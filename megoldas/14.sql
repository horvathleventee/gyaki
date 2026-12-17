INSERT INTO notifications(event_id,transfer_id) VALUES ($1,$2) ON CONFLICT(event_id) DO NOTHING;
