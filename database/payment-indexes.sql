BEGIN;

CREATE UNIQUE INDEX IF NOT EXISTS
    idx_payments_successful_order
ON payments(order_id)
WHERE status = 'SUCCESS';

COMMIT;