CREATE DATABASE notice;
\connect notice
CREATE TABLE notifications(event_id text PRIMARY KEY, transfer_id text NOT NULL, created_at timestamptz DEFAULT now());
