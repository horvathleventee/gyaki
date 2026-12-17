-- Írj paraméterezett PostgreSQL INSERT utasítást a notifications táblához. Az event_id értéke $1, a transfer_id értéke $2. Ismételt event_id esetén hagyd változatlanul a sort. Indítsd a notify parancsot, majd kétszer az npm.cmd run emit -- fix-14 parancsot. Ellenőrizd a sorok számát.
SELECT $1::text, $2::text;
