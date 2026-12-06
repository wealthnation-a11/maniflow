export const ABANDONED_CART_GRACE_PERIOD_MS = 2 * 60 * 60 * 1000;
export const LOW_STOCK_THRESHOLD = 2;
export const MAX_REVIEW_PHOTO_BYTES = 5 * 1024 * 1024;

export function isRecoveryEligible(lastSeenAt: string, now = Date.now()): boolean {
  const lastSeen = Date.parse(lastSeenAt);
  return Number.isFinite(lastSeen) && now - lastSeen >= ABANDONED_CART_GRACE_PERIOD_MS;
}

export function isLowStock(stock: number): boolean {
  return Number.isFinite(stock) && stock >= 0 && stock <= LOW_STOCK_THRESHOLD;
}

export function isReviewEligible(paymentStatus: string, orderStatus: string): boolean {
  return paymentStatus === "paid" || orderStatus === "delivered";
}

export function isValidReviewPhoto(mimeType: string, sizeBytes: number): boolean {
  return ["image/png", "image/jpeg", "image/jpg", "image/webp"].includes(mimeType)
    && Number.isFinite(sizeBytes)
    && sizeBytes > 0
    && sizeBytes <= MAX_REVIEW_PHOTO_BYTES;
}