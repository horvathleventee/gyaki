# MiniBank labor • 8–15. nap

## 1. Indulás

Indítsd el a Docker Desktopot és várd meg, amíg fut a motor. A MiniBank mappában mindegyik terminál külön folyamatot futtat. A parancsokat PowerShellhez írtam.

```powershell
npm.cmd run up
docker compose ps
npm.cmd run proba
```

A próba önállóan elindít két demo folyamatot, átküld egy forintot, majd visszautalja. A duplikációt külön kontrolleseménnyel is ellenőrzi. Az egyenlegek siker esetén visszaállnak. Az előzmények és értesítések megmaradnak, ezért több sorod lesz, mint a tanuló SQL-ben. A parancs végén a két Node folyamat leáll. A konténerek futnak tovább.

## 2. A két szolgáltatás kézzel

Az első terminálban indítsd a bankot, a másodikban az értesítőt.

```powershell
npm.cmd run bank:demo
```

```powershell
npm.cmd run notify:demo
```

A 12. nap után a bank:demo helyén használhatod a bank parancsot (02, 06, 09, 12 szükséges). A 14. nap után a notify:demo helyett notify (10, 13, 14 szükséges). A régi példányt előbb állítsd le Ctrl+C-vel. Módosítás után indítsd újra. Várd meg a Consumer has joined the group sort. A Kafka első indulásakor a csoport felállása eltarthat néhány másodpercig.

## 3. REST a harmadik terminálban

```powershell
$bank = 'http://127.0.0.1:3001'
$notice = 'http://127.0.0.1:3002'
Invoke-RestMethod "$bank/accounts/ACC-001"
$body = @{from='ACC-001';to='ACC-002';amount=25000;description='Proba'} | ConvertTo-Json
$tx = Invoke-RestMethod "$bank/transactions" -Method Post -ContentType 'application/json' -Body $body
$tx
Invoke-RestMethod "$bank/transactions" | ConvertTo-Json
Invoke-RestMethod "$notice/notifications" | ConvertTo-Json
```

Friss egyenlegeknél az eredmény 125 000 és 75 000 Ft. Keress az új id alapján. Az értesítés késhet, csak a GET kérést ismételd. Postmanben válaszd a POST metódust, a http://127.0.0.1:3001/transactions címet, majd Body → raw → JSON.

```json
{"from":"ACC-001","to":"ACC-002","amount":100,"description":"Teszt"}
```

Próbálj 0 összeget (400), ismeretlen célt (404), majd 999999 forintot (409). A sikertelen próbák nem hoznak létre FAILED sort, a FAILED minták korábbi tesztadatok.

## 4. GraphQL ugyanazon a szerveren

Postmanben POST http://127.0.0.1:3001/graphql, Body → GraphQL. A 7. napi lekérdezéshez a Variables mezőbe írd a {"id":"ACC-001"} objektumot. PowerShellből így kérhető le az előzmény.

```powershell
$query = @{query='query { transfers { id amount status description } }'} | ConvertTo-Json
Invoke-RestMethod "$bank/graphql" -Method Post -ContentType 'application/json' -Body $query | ConvertTo-Json -Depth 6
```

Kérj le egy nem létező mezőt is, majd keresd meg az errors mezőt. Az alábbi mutation valóban módosítja a helyi adatokat.

```graphql
mutation {
  transfer(from:"ACC-002", to:"ACC-001", amount:25000) { id status }
}
```

## 5. SQL és Kafka vizsgálat

DBeaver → New connection → PostgreSQL. Host 127.0.0.1, port 55432, user postgres, password local-demo-only. Az első adatbázis postgres, a második notice. Mindkettő ugyanazon a helyi szerveren van. DBeaver nélkül is elérhető.

```powershell
docker compose exec db psql -U postgres -d postgres -c "SELECT id,amount,status FROM transfers ORDER BY created_at DESC LIMIT 10"
docker compose exec db psql -U postgres -d notice -c "SELECT * FROM notifications ORDER BY created_at DESC LIMIT 10"
```

Az önálló SQL-feladatok minden indításkor friss, memóriában futó példányt használnak. A közös fejlesztői adatbázist itt nem állítottuk be. Ha majd kapsz hozzáférést, nevezz el külön LOCAL és DEV kapcsolatot. Ellenőrizd az adatbázis nevét a SELECT current_database(), current_user; lekérdezéssel. A saját mintatáblák ott nem feltétlenül léteznek.

Kafka UI → http://127.0.0.1:18080 → lab → Topics → transaction.completed → Messages. A Key mező a tranzakció id-ja. A Value tartalmazza az eventId és transferId mezőt. A Consumers résznél keresd a notify-lab csoportot. Az npm.cmd run emit parancs adatbázisbeli átutalás nélkül küld TEST kezdetű próbarekordot.

A watch -- notify-lab megfigyelő ugyanabban a csoportban átvehet partíciókat, és mentés nélkül nyugtázhat rekordokat. Csak az elkülönített 11. napi próbához használd, utána Ctrl+C. Külön audit csoporttal függetlenül olvashatsz.

## 6. Hibajegyek

1. **Eltűnt értesítés.** Állítsd le csak az értesítőt. Utalj 10 forintot. Keresd meg SQL-lel és a topicban, majd indítsd újra az értesítőt. Mikor jelenik meg a sor?
2. **Dupla értesítés.** Küldd el kétszer az npm.cmd run emit -- ticket2 eseményt. Bizonyítsd, hogy két rekordból egy mentés lett.
3. **Új GraphQL-mező.** A description már működik mintaként. Add hozzá a sender mezőt a labor/transaction.ts Transfer típusához. Indítsd újra, kérd le és hasonlítsd össze a REST válasszal.
4. **SQL-riport.** A friss 4. napi mintán keresd ki az elmúlt hét 100 000 forint feletti sikertelen tételeit. Mutasd meg, melyik feltétel zárja ki TX-3-at és TX-4-et.

## 7. Önálló újraépítés

Ha a kerettel már működik, készíts egy saját könyvtárat. Írd újra a két belépési pontot üres fájlból. Kezdd egy GET végponttal, majd adj hozzá paraméterezett SQL-t, tranzakciót, producert és külön consumer folyamatot. A labor/shared.ts segédfüggvényeit újrahasználhatod. Akkor vagy kész, ha mind a négy hibajegyet meg tudod ismételni és azonosítani tudod az eseményt minden lépésben.

## Leállítás és hibaelhárítás

- Ctrl+C mindkét szolgáltatás termináljában, majd npm.cmd run stop. Az up újraindítja a konténereket.
- ECONNREFUSED esetén ellenőrizd a docker compose ps kimenetét és a portot. A 3001 és 3002 csak a Node folyamatok futásakor él.
- EADDRINUSE esetén keresd meg a korábbi példány terminálját. A proba saját példányokat indít.
- Üres lista esetén ellenőrizd az adatbázist, a topicot, a csoportot és a naplókat. Az újraindítás a mentett pozíciótól folytatódik.
- A bank.sql és notify.sql inicializálás az első üres adatkönyvtárnál fut. A konténerek újraindítása nem tölti újra az adatokat.
