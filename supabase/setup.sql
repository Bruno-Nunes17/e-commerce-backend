CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TYPE order_status AS ENUM ('pending', 'paid', 'shipped', 'completed', 'cancelled');

CREATE TABLE clients (
  id uuid PRIMARY KEY DEFAULT auth.uid(),
  name text NOT NULL,
  email text UNIQUE NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE products (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  name text NOT NULL,
  description text,
  price numeric(10,2) NOT NULL CHECK (price >= 0),
  stock int NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE orders (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  client_id uuid NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  total numeric(10,2) DEFAULT 0,
  status order_status DEFAULT 'pending',
  created_at timestamptz DEFAULT now()
);

CREATE TABLE order_items (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  quantity int NOT NULL CHECK (quantity > 0),
  unit_price numeric(10,2) NOT NULL,
  subtotal numeric(10,2) GENERATED ALWAYS AS (quantity * unit_price) STORED
);

CREATE OR REPLACE FUNCTION calculate_order_total(order_uuid uuid)
RETURNS void LANGUAGE plpgsql AS $$
DECLARE
  v_total numeric;
BEGIN
  SELECT COALESCE(SUM(subtotal), 0)
  INTO v_total
  FROM order_items
  WHERE order_id = order_uuid;

  UPDATE orders
  SET total = v_total
  WHERE id = order_uuid;
END;
$$;

CREATE OR REPLACE FUNCTION trg_update_order_total()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  PERFORM calculate_order_total(CASE WHEN TG_OP = 'DELETE' THEN OLD.order_id ELSE NEW.order_id END);
  RETURN NULL;
END;
$$;

CREATE TRIGGER update_order_total
AFTER INSERT OR UPDATE OR DELETE ON order_items
FOR EACH ROW
EXECUTE FUNCTION trg_update_order_total();

CREATE OR REPLACE VIEW v_order_summary AS
SELECT 
  o.id AS order_id,
  c.name AS client_name,
  o.status,
  o.total,
  COUNT(oi.id) AS total_items,
  o.created_at
FROM orders o
JOIN clients c ON c.id = o.client_id
LEFT JOIN order_items oi ON oi.order_id = o.id
GROUP BY o.id, c.name;

ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "select_own_client"
  ON clients
  FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "update_own_client"
  ON clients
  FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "select_own_orders"
  ON orders
  FOR SELECT
  USING (auth.uid() = client_id);

CREATE POLICY "insert_own_orders"
  ON orders
  FOR INSERT
  WITH CHECK (auth.uid() = client_id);

CREATE POLICY "select_own_order_items"
  ON order_items
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM orders o
      WHERE o.id = order_items.order_id
      AND o.client_id = auth.uid()
    )
  );
