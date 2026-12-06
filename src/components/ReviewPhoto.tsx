import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export default function ReviewPhoto({ reviewId, photoPath, alt }: { reviewId: string; photoPath: string | null; alt: string }) {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setUrl(null);
    if (!photoPath) return () => { active = false; };

    supabase.functions.invoke("get-store-review-photo", { body: { review_id: reviewId } })
      .then(({ data, error }) => {
        if (active && !error && typeof (data as any)?.url === "string") setUrl((data as any).url);
      });

    return () => { active = false; };
  }, [reviewId, photoPath]);

  if (!url) return null;
  return <img src={url} alt={alt} loading="lazy" className="mt-3 max-h-56 w-auto max-w-full rounded-md object-contain" />;
}