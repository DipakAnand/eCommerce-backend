BEGIN;

-- 1. Users table

CREATE TABLE users (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    name VARCHAR(100) NOT NULL,

    email VARCHAR(255) NOT NULL UNIQUE,

    password_hash TEXT NOT NULL,

    role VARCHAR(20) NOT NULL DEFAULT 'CUSTOMER'
        CHECK (role IN ('CUSTOMER', 'ADMIN')),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- 2. Products table

CREATE TABLE products (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    name VARCHAR(150) NOT NULL,

    price NUMERIC(12, 2) NOT NULL
        CHECK (price > 0),

    stock INTEGER NOT NULL DEFAULT 0
        CHECK (stock >= 0),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- 3. Carts table

CREATE TABLE carts (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    user_id INTEGER NOT NULL UNIQUE
        REFERENCES users(id) ON DELETE CASCADE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- 4. Cart items table

CREATE TABLE cart_items (
    cart_id INTEGER NOT NULL
        REFERENCES carts(id) ON DELETE CASCADE,

    product_id INTEGER NOT NULL
        REFERENCES products(id) ON DELETE CASCADE,

    quantity INTEGER NOT NULL
        CHECK (quantity > 0),

    PRIMARY KEY (cart_id, product_id)
);


-- 5. Orders table

CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id INTEGER NOT NULL
        REFERENCES users(id) ON DELETE RESTRICT,

    total_price NUMERIC(14, 2) NOT NULL
        CHECK (total_price >= 0),

    status VARCHAR(20) NOT NULL DEFAULT 'PLACED'
        CHECK (
            status IN (
                'PLACED',
                'CONFIRMED',
                'SHIPPED',
                'DELIVERED',
                'CANCELLED'
            )
        ),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    cancelled_at TIMESTAMPTZ
);


-- 6. Order items table

CREATE TABLE order_items (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    order_id UUID NOT NULL
        REFERENCES orders(id) ON DELETE RESTRICT,

    product_id INTEGER NOT NULL
        REFERENCES products(id) ON DELETE RESTRICT,

    product_name VARCHAR(150) NOT NULL,

    unit_price NUMERIC(12, 2) NOT NULL
        CHECK (unit_price > 0),

    quantity INTEGER NOT NULL
        CHECK (quantity > 0),

    subtotal NUMERIC(14, 2)
        GENERATED ALWAYS AS (unit_price * quantity) STORED,

    UNIQUE (order_id, product_id)
);


-- 7. Payments table

CREATE TABLE payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    order_id UUID NOT NULL
        REFERENCES orders(id) ON DELETE RESTRICT,

    amount NUMERIC(14, 2) NOT NULL
        CHECK (amount > 0),

    status VARCHAR(20) NOT NULL DEFAULT 'PENDING'
        CHECK (
            status IN (
                'PENDING',
                'SUCCESS',
                'FAILED',
                'REFUNDED'
            )
        ),

    idempotency_key VARCHAR(255) NOT NULL UNIQUE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMIT;