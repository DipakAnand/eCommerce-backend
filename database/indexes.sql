BEGIN;

CREATE INDEX IF NOT EXISTS idx_orders_user_created_id
ON orders(user_id, created_at DESC, id ASC);

DROP INDEX IF EXISTS idx_orders_user_id;

COMMIT;