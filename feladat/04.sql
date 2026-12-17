-- A transfers táblában keresd a bárhol albérlet szót tartalmazó description értékeket, kis- és nagybetűtől függetlenül. Csak az id kell növekvően. Extra feladatként keresd az elmúlt 7 nap 100 000 Ft feletti FAILED tételeit. A friss mintában csak TX-2 jó. Dev kapcsolaton kizárólag engedélyezett olvasást végezz, ellenőrizd a szervert és az adatbázis nevét.
select id from transfers 
where description ILIKE '%albérlet%'
order by id 
