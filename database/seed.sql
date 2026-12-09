BEGIN;

INSERT INTO products (name, price, stock)
VALUES
    ('Laptop', 55000.00, 10),
    ('Mobile', 25000.00, 20),
    ('Headphones', 2000.00, 30);

COMMIT;