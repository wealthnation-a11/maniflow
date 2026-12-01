CREATE TABLE public.abandoned_carts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  store_slug text NOT NULL,
  session_id text NOT NULL,
  customer_name text NOT NULL,
  customer_phone text NOT NULL,
  items jsonb NOT NULL DEFAULT '[]'::jsonb,
  subtotal numeric NOT NULL DEFAULT 0,
  delivery_zone text,
  delivery_fee numeric NOT NULL DEFAULT 0,
  discount_code text,
  discount_amount numeric NOT NULL DEFAULT 0,
  amount numeric NOT NULL DEFAULT 0,
  currency text NOT NULL DEFAULT 'NGN',
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'converted')),
  converted_order_id uuid REFERENCES public.orders(id) ON DELETE SET NULL,
  last_seen_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, session_id)
);
GRANT SELECT, DELETE ON public.abandoned_carts TO authenticated;
GRANT ALL ON public.abandoned_carts TO service_role;
ALTER TABLE public.abandoned_carts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Shop owners read their checkout drop-offs" ON public.abandoned_carts FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "Shop owners delete their checkout drop-offs" ON public.abandoned_carts FOR DELETE TO authenticated USING (user_id = (select auth.uid()));
CREATE INDEX abandoned_carts_user_seen_idx ON public.abandoned_carts (user_id, last_seen_at DESC);
CREATE TRIGGER abandoned_carts_updated_at BEFORE UPDATE ON public.abandoned_carts FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.store_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  order_id uuid NOT NULL UNIQUE REFERENCES public.orders(id) ON DELETE CASCADE,
  customer_name text NOT NULL,
  rating smallint NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment text NOT NULL DEFAULT '',
  approved boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.store_reviews TO anon;
GRANT SELECT, UPDATE, DELETE ON public.store_reviews TO authenticated;
GRANT ALL ON public.store_reviews TO service_role;
ALTER TABLE public.store_reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read approved store reviews" ON public.store_reviews FOR SELECT TO anon USING (approved = true);
CREATE POLICY "Shoppers read approved reviews and owners read their own" ON public.store_reviews FOR SELECT TO authenticated USING (approved = true OR store_id = (select auth.uid()));
CREATE POLICY "Shop owners moderate their own reviews" ON public.store_reviews FOR UPDATE TO authenticated USING (store_id = (select auth.uid())) WITH CHECK (store_id = (select auth.uid()));
CREATE POLICY "Shop owners remove their own reviews" ON public.store_reviews FOR DELETE TO authenticated USING (store_id = (select auth.uid()));
CREATE INDEX store_reviews_store_approved_created_idx ON public.store_reviews (store_id, approved, created_at DESC);
CREATE TRIGGER store_reviews_updated_at BEFORE UPDATE ON public.store_reviews FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();