import { ChangeEvent, useCallback, useEffect, useMemo, useState } from "react";
import { Star } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import ReviewPhoto from "@/components/ReviewPhoto";
import { isValidReviewPhoto, MAX_REVIEW_PHOTO_BYTES } from "../../supabase/functions/_shared/storeFollowupRules.ts";

type Review = { id: string; customer_name: string; rating: number; comment: string; photo_path: string | null; created_at: string };

function readPhotoDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === "string" ? resolve(reader.result) : reject(new Error("Could not read photo"));
    reader.onerror = () => reject(new Error("Could not read photo"));
    reader.readAsDataURL(file);
  });
}

export default function StoreReviewsSection({ storeId, businessName }: { storeId: string; businessName: string }) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [open, setOpen] = useState(false);
  const [trackingCode, setTrackingCode] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState("");

  const loadReviews = useCallback(async () => {
    const { data } = await supabase.from("store_reviews")
      .select("id, customer_name, rating, comment, photo_path, created_at")
      .eq("store_id", storeId)
      .eq("approved", true)
      .order("created_at", { ascending: false });
    setReviews(data ?? []);
  }, [storeId]);

  useEffect(() => { loadReviews(); }, [loadReviews]);
  useEffect(() => () => { if (photoPreview) URL.revokeObjectURL(photoPreview); }, [photoPreview]);

  const average = useMemo(() => reviews.length
    ? reviews.reduce((sum, review) => sum + Number(review.rating), 0) / reviews.length
    : 0, [reviews]);

  const submitReview = async () => {
    if (trackingCode.trim().length < 6) { toast.error("Enter the tracking code from your order"); return; }
    setSubmitting(true);
    try {
      const photoDataUrl = photoFile ? await readPhotoDataUrl(photoFile) : "";
      const { data, error } = await supabase.functions.invoke("submit-store-review", {
        body: { tracking_code: trackingCode.trim(), rating, comment, photo_data_url: photoDataUrl },
      });
      if (error || (data as any)?.error) {
        let message = (data as any)?.error || "Could not submit your review";
        const context = (error as any)?.context;
        if (context instanceof Response) {
          const responseBody = await context.clone().json().catch(() => null);
          message = responseBody?.error || message;
        }
        toast.error(message);
        return;
      }
      toast.success("Thanks — your review was sent to the shop owner for approval.");
      setOpen(false);
      setTrackingCode("");
      setRating(5);
      setComment("");
      setPhotoFile(null);
      setPhotoPreview(null);
      setPhotoError("");
    } catch {
      toast.error("Could not submit your review");
    } finally {
      setSubmitting(false);
    }
  };

  const handlePhotoChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0] ?? null;
    setPhotoError("");
    if (!file) { setPhotoFile(null); setPhotoPreview(null); return; }
    if (!isValidReviewPhoto(file.type, file.size)) {
      setPhotoFile(null);
      setPhotoPreview(null);
      setPhotoError(file.size > MAX_REVIEW_PHOTO_BYTES
        ? `Photo must be ${MAX_REVIEW_PHOTO_BYTES / (1024 * 1024)} MB or smaller.`
        : "Choose a PNG, JPG, or WEBP photo.");
      event.currentTarget.value = "";
      return;
    }
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  return (
    <section className="max-w-5xl mx-auto px-4 py-6" aria-labelledby="store-reviews-heading">
      <div className="flex items-center justify-between gap-3 border-b pb-3">
        <div>
          <h2 id="store-reviews-heading" className="font-heading font-semibold text-base">Customer reviews</h2>
          <div className="flex items-center gap-1.5 mt-1 text-xs text-muted-foreground">
            <Star className="h-3.5 w-3.5 fill-warning text-warning" />
            <span className="font-medium text-foreground">{reviews.length ? average.toFixed(1) : "—"}</span>
            <span>· {reviews.length} approved review{reviews.length === 1 ? "" : "s"}</span>
          </div>
        </div>
        <Button size="sm" variant="outline" className="shrink-0 text-xs" onClick={() => setOpen(true)}>
          Leave a review
        </Button>
      </div>

      {reviews.length === 0 ? (
        <p className="py-5 text-sm text-muted-foreground">No reviews yet.</p>
      ) : (
        <ul className="divide-y">
          {reviews.map((review) => (
            <li key={review.id} className="py-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-medium">{review.customer_name || "Verified buyer"}</p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">Verified buyer · {new Date(review.created_at).toLocaleDateString()}</p>
                </div>
                <div className="flex shrink-0" aria-label={`${review.rating} out of 5 stars`}>
                  {Array.from({ length: 5 }, (_, index) => (
                    <Star key={index} className={`h-3.5 w-3.5 ${index < review.rating ? "fill-warning text-warning" : "text-muted-foreground/30"}`} />
                  ))}
                </div>
              </div>
              {review.comment ? <p className="text-sm mt-2 whitespace-pre-wrap">{review.comment}</p> : null}
              <ReviewPhoto reviewId={review.id} photoPath={review.photo_path} alt={`Photo shared by ${review.customer_name}`} />
            </li>
          ))}
        </ul>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Review {businessName}</DialogTitle>
            <DialogDescription>Use the tracking code from your paid or delivered order. The shop owner approves reviews before they appear.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="review-tracking-code" className="text-xs">Order tracking code</Label>
              <Input id="review-tracking-code" value={trackingCode} onChange={(event) => setTrackingCode(event.target.value)} placeholder="e.g. abc12345" className="mt-1" autoComplete="off" />
            </div>
            <div>
              <Label className="text-xs">Your rating</Label>
              <div className="flex gap-1 mt-1" role="radiogroup" aria-label="Rating">
                {Array.from({ length: 5 }, (_, index) => {
                  const value = index + 1;
                  return (
                    <Button key={value} type="button" variant="ghost" size="icon" className="h-9 w-9" aria-label={`${value} star${value === 1 ? "" : "s"}`} aria-pressed={rating === value} onClick={() => setRating(value)}>
                      <Star className={`h-5 w-5 ${value <= rating ? "fill-warning text-warning" : "text-muted-foreground"}`} />
                    </Button>
                  );
                })}
              </div>
            </div>
            <div>
              <Label htmlFor="review-comment" className="text-xs">Comment (optional)</Label>
              <Textarea id="review-comment" value={comment} onChange={(event) => setComment(event.target.value)} maxLength={1000} rows={4} placeholder="How was your experience?" className="mt-1" />
            </div>
            <div>
              <Label htmlFor="review-photo" className="text-xs">Photo (optional, up to 5 MB)</Label>
              <Input id="review-photo" type="file" accept="image/png,image/jpeg,image/webp" onChange={handlePhotoChange} className="mt-1 text-xs" />
              {photoError ? <p className="text-xs text-destructive mt-1">{photoError}</p> : null}
              {photoPreview ? <img src={photoPreview} alt="Review photo preview" className="mt-2 max-h-40 max-w-full rounded-md object-contain" /> : null}
            </div>
            <Button className="w-full" disabled={submitting || trackingCode.trim().length < 6} onClick={submitReview}>
              {submitting ? "Sending…" : "Submit review"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}