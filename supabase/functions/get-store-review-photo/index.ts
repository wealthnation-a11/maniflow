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
    const reviewId = String(body?.review_id ?? "").trim();
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(reviewId)) {
      return json({ error: "Invalid review" }, 400);
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !serviceKey) return json({ error: "Photo access is temporarily unavailable" }, 500);
    const admin = createClient(supabaseUrl, serviceKey);

    let viewerId: string | null = null;
    const token = req.headers.get("Authorization")?.match(/^Bearer\s+(.+)$/i)?.[1];
    if (token) {
      const { data } = await admin.auth.getUser(token);
      viewerId = data.user?.id ?? null;
    }

    const { data: review } = await admin.from("store_reviews")
      .select("store_id, photo_path, approved")
      .eq("id", reviewId)
      .maybeSingle();
    if (!review?.photo_path || (!review.approved && review.store_id !== viewerId)) {
      return json({ error: "Photo not available" }, 404);
    }

    const { data, error } = await admin.storage.from("store-review-photos").createSignedUrl(review.photo_path, 60 * 60);
    if (error || !data?.signedUrl) return json({ error: "Photo not available" }, 404);
    return json({ url: data.signedUrl });
  } catch {
    return json({ error: "Photo not available" }, 500);
  }
});