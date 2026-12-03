CREATE OR REPLACE FUNCTION public.save_abandoned_cart(
  p_user_id uuid,
  p_store_slug text,
  p_session_id text,
  p_customer_name text,
  p_customer_phone text,
  p_items jsonb,
  p_subtotal numeric,
  p_delivery_zone text,
  p_delivery_fee numeric,
  p_discount_code text,
  p_discount_amount numeric,
  p_amount numeric,
  p_currency text
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  affected_rows integer;
BEGIN
  INSERT INTO public.abandoned_carts (
    user_id, store_slug, session_id, customer_name, customer_phone, items,
    subtotal, delivery_zone, delivery_fee, discount_code, discount_amount,
    amount, currency, status, converted_order_id, last_seen_at
  ) VALUES (
    p_user_id, p_store_slug, p_session_id, p_customer_name, p_customer_phone, p_items,
    p_subtotal, p_delivery_zone, p_delivery_fee, p_discount_code, p_discount_amount,
    p_amount, p_currency, 'open', NULL, now()
  )
  ON CONFLICT (user_id, session_id) DO UPDATE SET
    store_slug = EXCLUDED.store_slug,
    customer_name = EXCLUDED.customer_name,
    customer_phone = EXCLUDED.customer_phone,
    items = EXCLUDED.items,
    subtotal = EXCLUDED.subtotal,
    delivery_zone = EXCLUDED.delivery_zone,
    delivery_fee = EXCLUDED.delivery_fee,
    discount_code = EXCLUDED.discount_code,
    discount_amount = EXCLUDED.discount_amount,
    amount = EXCLUDED.amount,
    currency = EXCLUDED.currency,
    last_seen_at = now()
  WHERE public.abandoned_carts.status = 'open';

  GET DIAGNOSTICS affected_rows = ROW_COUNT;
  RETURN affected_rows > 0;
END;
$$;
REVOKE ALL ON FUNCTION public.save_abandoned_cart(uuid, text, text, text, text, jsonb, numeric, text, numeric, text, numeric, numeric, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.save_abandoned_cart(uuid, text, text, text, text, jsonb, numeric, text, numeric, text, numeric, numeric, text) TO service_role;
ALTER TABLE public.products ALTER COLUMN low_stock_threshold SET DEFAULT 2;