import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") return json({ error: "Invalid request" }, 400);

    const slug = String(body.slug ?? "").trim().toLowerCase().slice(0, 100);
    const sessionId = String(body.session_id ?? "").trim();
    const customerName = String(body.customer_name ?? "").trim().slice(0, 120);
    const customerPhone = String(body.customer_phone ?? "").trim().slice(0, 40);
    const rawItems = Array.isArray(body.items) ? body.items : [];
    if (!slug || !/^[a-z0-9-]{2,100}$/.test(slug)) return json({ error: "Invalid store link" }, 400);
    if (!/^[A-Za-z0-9_-]{1,128}$/.test(sessionId)) return json({ error: "Invalid checkout session" }, 400);
    if (customerName.length < 2 || customerPhone.replace(/\D/g, "").length < 7) {
      return json({ error: "Enter your name and a valid phone number" }, 400);
    }
    if (rawItems.length === 0 || rawItems.length > 50) return json({ error: "Invalid cart" }, 400);

    const items = rawItems.map((item: any) => ({
      product_id: String(item?.product_id ?? ""),
      quantity: Number(item?.quantity),
    }));
    if (items.some((item: any) => !/^[0-9a-f-]{36}$/i.test(item.product_id) || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 99)) {
      return json({ error: "Invalid cart items" }, 400);
    }
    if (new Set(items.map((item: any) => item.product_id)).size !== items.length) {
      return json({ error: "Duplicate cart items" }, 400);
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !serviceKey) return json({ error: "Store recovery is temporarily unavailable" }, 500);
    const admin = createClient(supabaseUrl, serviceKey);

    const { data: profile } = await admin.from("profiles")
      .select("id, store_slug, currency, delivery_zones")
      .eq("store_slug", slug)
      .maybeSingle();
    if (!profile) return json({ error: "Store not found" }, 404);

    const { data: products, error: productError } = await admin.from("products")
      .select("id, name, price, stock, track_inventory")
      .eq("user_id", profile.id)
      .in("id", items.map((item: any) => item.product_id));
    if (productError || !products || products.length !== items.length) return json({ error: "Some items are no longer available" }, 409);

    const lines: Array<{ product_id: string; name: string; price: number; quantity: number; subtotal: number }> = [];
    for (const item of items) {
      const product = products.find((entry: any) => entry.id === item.product_id);
      if (!product || (product.track_inventory && Number(product.stock) < item.quantity)) {
        return json({ error: "Some items are no longer available in that quantity" }, 409);
      }
      const price = Number(product.price);
      lines.push({ product_id: product.id, name: product.name, price, quantity: item.quantity, subtotal: price * item.quantity });
    }

    const subtotal = lines.reduce((sum, line) => sum + line.subtotal, 0);
    const zones = Array.isArray(profile.delivery_zones) ? profile.delivery_zones as Array<{ name: string; fee: number }> : [];
    const requestedZone = String(body.delivery_zone ?? "").trim().slice(0, 80);
    const zone = zones.find((entry) => entry.name === requestedZone);
    const deliveryZone = zone?.name ?? null;
    const deliveryFee = zone ? Math.max(0, Number(zone.fee) || 0) : 0;

    let discountCode: string | null = null;
    let discountAmount = 0;
    const requestedCode = String(body.discount_code ?? "").trim().toUpperCase().slice(0, 40);
    if (requestedCode) {
      const { data: discount } = await admin.from("discount_codes")
        .select("code, discount_type, discount_value, min_order_amount, max_uses, used_count, active, expires_at")
        .eq("user_id", profile.id)
        .eq("code", requestedCode)
        .maybeSingle();
      if (discount?.active && (!discount.expires_at || new Date(discount.expires_at) >= new Date())
        && (discount.max_uses == null || discount.used_count < discount.max_uses)
        && subtotal >= Number(discount.min_order_amount)) {
        discountCode = discount.code;
        discountAmount = discount.discount_type === "percent"
          ? Math.round(subtotal * Math.min(100, Number(discount.discount_value)) / 100)
          : Math.min(subtotal, Number(discount.discount_value));
      }
    }

    const amount = Math.max(0, subtotal - discountAmount + deliveryFee);
    const { error: saveError } = await admin.from("abandoned_carts").upsert({
      user_id: profile.id,
      store_slug: profile.store_slug,
      session_id: sessionId,
      customer_name: customerName,
      customer_phone: customerPhone,
      items: lines,
      subtotal,
      delivery_zone: deliveryZone,
      delivery_fee: deliveryFee,
      discount_code: discountCode,
      discount_amount: discountAmount,
      amount,
      currency: profile.currency || "NGN",
      status: "open",
      converted_order_id: null,
      last_seen_at: new Date().toISOString(),
    }, { onConflict: "user_id,session_id" });
    if (saveError) return json({ error: "Could not save your checkout details" }, 500);

    return json({ captured: true });
  } catch {
    return json({ error: "Could not save your checkout details" }, 500);
  }
});