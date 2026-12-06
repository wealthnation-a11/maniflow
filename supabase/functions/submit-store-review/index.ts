import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { isReviewEligible, isValidReviewPhoto, MAX_REVIEW_PHOTO_BYTES } from "../_shared/storeFollowupRules.ts";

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
    const trackingCode = String(body.tracking_code ?? "").trim().toLowerCase();
    const rating = Number(body.rating);
    const comment = String(body.comment ?? "").trim();
    const photoDataUrl = typeof body.photo_data_url === "string" ? body.photo_data_url : "";
    if (!/^[a-z0-9_-]{6,64}$/.test(trackingCode)) return json({ error: "Enter a valid order tracking code" }, 400);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) return json({ error: "Choose a rating from 1 to 5 stars" }, 400);
    if (comment.length > 1000) return json({ error: "Review must be 1,000 characters or fewer" }, 400);

    let photoBytes: Uint8Array | null = null;
    let photoMime = "";
    if (photoDataUrl) {
      const photoMatch = photoDataUrl.match(/^data:(image\/(?:png|jpe?g|webp));base64,([A-Za-z0-9+/]+={0,2})$/i);
      if (!photoMatch) return json({ error: "Choose a PNG, JPG, or WEBP photo" }, 400);
      photoMime = photoMatch[1].toLowerCase();
      try {
        const decoded = atob(photoMatch[2]);
        photoBytes = Uint8Array.from(decoded, (character) => character.charCodeAt(0));
      } catch {
        return json({ error: "The selected photo could not be read" }, 400);
      }
      if (!isValidReviewPhoto(photoMime, photoBytes.byteLength)) {
        return json({ error: `Photo must be PNG, JPG, or WEBP and no larger than ${MAX_REVIEW_PHOTO_BYTES / (1024 * 1024)} MB` }, 400);
      }
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !serviceKey) return json({ error: "Reviews are temporarily unavailable" }, 500);
    const admin = createClient(supabaseUrl, serviceKey);
    const { data: order } = await admin.from("orders")
      .select("id, user_id, customer_name, payment_status, status")
      .eq("tracking_code", trackingCode)
      .maybeSingle();
    if (!order) return json({ error: "Order not found. Check the tracking code." }, 404);
    if (!isReviewEligible(order.payment_status, order.status)) {
      return json({ error: "You can review after your payment is confirmed or your order is delivered" }, 403);
    }

    const { data: existingReview } = await admin.from("store_reviews")
      .select("id")
      .eq("order_id", order.id)
      .maybeSingle();
    if (existingReview) return json({ error: "A review has already been submitted for this order" }, 409);

    let photoPath: string | null = null;
    if (photoBytes && photoMime) {
      const extension = photoMime.split("/")[1].replace("jpeg", "jpg");
      photoPath = `${order.user_id}/${order.id}/${crypto.randomUUID()}.${extension}`;
      const { error: uploadError } = await admin.storage.from("store-review-photos").upload(photoPath, photoBytes, {
        contentType: photoMime,
        upsert: false,
      });
      if (uploadError) return json({ error: "Could not upload the review photo" }, 500);
    }

    const { error } = await admin.from("store_reviews").insert({
      store_id: order.user_id,
      order_id: order.id,
      customer_name: order.customer_name,
      rating,
      comment,
      approved: false,
      photo_path: photoPath,
    });
    if (error) {
      if (photoPath) await admin.storage.from("store-review-photos").remove([photoPath]);
      if (error.code === "23505") return json({ error: "A review has already been submitted for this order" }, 409);
      return json({ error: "Could not submit your review" }, 500);
    }
    return json({ submitted: true }, 201);
  } catch {
    return json({ error: "Could not submit your review" }, 500);
  }
});