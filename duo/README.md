# MiniBank Duo

[Magyar útmutató lépésenként](https://gyaki.vercel.app/duo) · [Helyi változat](../duo.html)

A duo mappából, futó Docker Desktop mellett indítható.

```powershell
docker compose up -d --build --wait
curl.exe -i -X POST "http://127.0.0.1:3210/payments?amount=2500"
docker compose logs -f bank notify
```

A napló követését Ctrl+C zárja be. A konténereket a `docker compose stop` állítja le.
