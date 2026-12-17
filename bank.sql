CREATE TABLE accounts(id text PRIMARY KEY, balance integer NOT NULL CHECK(balance>=0));
INSERT INTO accounts VALUES ('ACC-001',150000),('ACC-002',50000),('ACC-003',0);
CREATE TABLE transfers(id text PRIMARY KEY, sender text REFERENCES accounts, recipient text REFERENCES accounts, amount integer CHECK(amount>0), description text, status text, created_at timestamptz DEFAULT now());
-- Korábbi történet. A fenti nyitóegyenlegek már tartalmazzák a könyvelt tételeket.
INSERT INTO transfers VALUES
('TX-1','ACC-001','ACC-002',25000,'Albérlet','COMPLETED',now()-interval '1 day'),
('TX-2','ACC-002','ACC-001',120000,'albérlet május','FAILED',now()-interval '2 days'),
('TX-3','ACC-002','ACC-001',100000,NULL,'FAILED',now()-interval '3 days'),
('TX-4','ACC-003','ACC-001',180000,'Autó','FAILED',now()-interval '8 days'),
('TX-5','ACC-001','ACC-003',500,'Kávé','PENDING',now());
