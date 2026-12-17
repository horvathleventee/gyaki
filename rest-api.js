function miniApi() {
  let rows, next;
  function reset() {
    rows = [
      { id: 1, name: "Anna", active: true },
      { id: 2, name: "Bence", active: false },
      { id: 3, name: "Dóra", active: true },
    ];
    next = 4;
  }
  reset();
  return (
    method,
    path,
    text = "",
    token = "demo",
    type = "application/json",
  ) => {
    const result = (status, body, extra = {}) => ({
      status,
      body,
      headers: {
        ...(status === 204
          ? {}
          : { "Content-Type": "application/json; charset=utf-8" }),
        ...extra,
      },
    });
    const error = (n, message, h) => result(n, { message }, h);
    if (
      path.includes("..") ||
      path.includes("%") ||
      !/^\/api\/[a-zA-Z0-9/?&=_.%-]*$/.test(path)
    )
      return error(400, "A cím /api/ kezdetű relatív útvonal legyen.");
    const url = new URL(path, "http://localhost");
    const match = /^\/api\/users(?:\/(\d+))?$/.exec(url.pathname);
    if (method === "POST" && path === "/api/reset") {
      reset();
      return result(200, rows.slice());
    }
    if (!match)
      return error(
        404,
        "Nincs ilyen végpont. Próbáld az /api/users útvonalat.",
      );
    if (token !== "demo" && token !== "reader")
      return error(401, "Válassz egy bemutató tokent.", {
        "WWW-Authenticate": "Bearer",
      });
    if (token === "reader" && method !== "GET")
      return error(403, "Az olvasó csak GET kérést küldhet.");
    const id = Number(match[1]),
      single = match[1] !== undefined;
    const allowed = single
      ? ["GET", "PUT", "PATCH", "DELETE"]
      : ["GET", "POST"];
    if (!allowed.includes(method))
      return error(405, "Ehhez a címhez másik metódus kell.", {
        Allow: allowed.join(", "),
      });
    const index = rows.findIndex((r) => r.id === id);
    if (single && index < 0)
      return error(404, "Nincs ilyen azonosítójú ügyfél.");
    if (method === "GET") {
      if (single) return result(200, rows[index]);
      const active = url.searchParams.get("active"),
        limit = url.searchParams.get("limit");
      if (
        [...url.searchParams.keys()].some(
          (k) => !["active", "limit"].includes(k),
        ) ||
        (active !== null && !["true", "false"].includes(active)) ||
        (limit !== null && !/^[1-9]\d*$/.test(limit))
      )
        return error(
          400,
          "Használd az active=true vagy false szűrőt és pozitív egész limitet.",
        );
      return result(
        200,
        rows
          .filter((r) => active === null || String(r.active) === active)
          .slice(0, limit === null ? rows.length : Number(limit)),
      );
    }
    if (method === "DELETE") {
      rows.splice(index, 1);
      return result(204);
    }
    if (type.split(";")[0].trim() !== "application/json")
      return error(415, "A Content-Type legyen application/json.");
    let obj;
    try {
      obj = JSON.parse(text);
    } catch {
      return error(
        400,
        "Hibás JSON. Ellenőrizd az idézőjeleket és a vesszőket.",
      );
    }
    if (
      !obj ||
      typeof obj !== "object" ||
      Array.isArray(obj) ||
      !Object.keys(obj).length ||
      Object.keys(obj).some((k) => !["name", "active"].includes(k))
    )
      return error(
        400,
        "Csak name és active mező adható meg. Az id-t a szerver kezeli.",
      );
    if (
      ("name" in obj || method !== "PATCH") &&
      (typeof obj.name !== "string" || !obj.name.trim() || obj.name.length > 60)
    )
      return error(400, "A name 1–60 karakteres szöveg legyen.");
    if (
      ("active" in obj || method === "PUT") &&
      typeof obj.active !== "boolean"
    )
      return error(
        400,
        "Az active logikai érték kell legyen. PUT esetén mindkét mező kötelező.",
      );
    if (method === "POST") {
      const row = {
        id: next++,
        name: obj.name.trim(),
        active: obj.active ?? true,
      };
      rows.push(row);
      return result(201, row, { Location: "/api/users/" + row.id });
    }
    rows[index] = { ...rows[index], ...obj };
    return result(200, rows[index]);
  };
}
if (typeof module !== "undefined") module.exports = miniApi;
