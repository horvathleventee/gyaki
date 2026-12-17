# Kiegészítő megoldások

## 4. nap és 4. hibajegy

```sql
SELECT id, amount, created_at
FROM transfers
WHERE status = 'FAILED'
  AND amount > 100000
  AND created_at >= now() - interval '7 days'
ORDER BY created_at DESC;
```

TX-2 felel meg a friss mintában. TX-3 pontosan a határon van, TX-4 nyolcnapos. A Dockerben eltelt idő számít. Az önálló SQL-futtató a példát minden alkalommal újratölti.

## 1. hibajegy

Ha megvan a transfers sor és a Kafka rekord, akkor a producer eljutott a küldésig. A notify-lab csoport aktív tagjait és lemaradását nézd. Újraindítás után a sor megjelenik, ha a rekord még elérhető és másik tag nem nyugtázta. A notice adatbázisban helyettesítsd be az azonosítót.

```sql
SELECT * FROM notifications WHERE transfer_id = 'IDE-AZ-ID';
```

## 2. hibajegy

```sql
SELECT COUNT(*) FROM notifications WHERE event_id = 'ticket2';
```

Az eredmény 1. A Kafka UI-ban két eltérő offset látszik azonos kulccsal és azonos eventId-val. Az elsődleges kulcs és az ON CONFLICT akadályozza meg a második mentést. Azonos transferId és eltérő eventId két külön esemény.

## 3. hibajegy

A Transfer definíciójában a description után add hozzá a sender: ID mezőt. A listázás már visszaadja a sender oszlopot, ezért a mező alapértelmezett feloldása elég. Újraindítás után futtasd a query { transfers { id sender } } lekérdezést.

## 12. nap

A COMMIT után kieshet a Kafka. Az outbox mintában egy küldendő eseménysort is ugyanabban az adatbázis-tranzakcióban rögzítenél. Külön folyamat továbbítaná, majd jelölné küldöttnek. Ismétlés ekkor is lehetséges, ezért kell a fogyasztói védelem. A gyakorlóprojektben ezt a hibalehetőséget meghagytuk.
