-- Az accounts táblából kérd le az id és balance mezőt a pozitív egyenlegekre, csökkenő összeg szerint. Futtasd az npm.cmd run sql -- 3 parancsot. Utána próbáld ki LIMIT 1-gyel, majd állítsd vissza a két sort.
SELECT id FROM accounts
WHERE balance > 0
order by balance desc
