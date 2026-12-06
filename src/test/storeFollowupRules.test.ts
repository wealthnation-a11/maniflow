import { describe, expect, it } from "vitest";
import {
  ABANDONED_CART_GRACE_PERIOD_MS,
  isValidReviewPhoto,
  isLowStock,
  isRecoveryEligible,
  isReviewEligible,
  MAX_REVIEW_PHOTO_BYTES,
} from "../../supabase/functions/_shared/storeFollowupRules.ts";

describe("store follow-up rules", () => {
  it("shows a checkout drop-off after two hours, but not before", () => {
    const now = Date.parse("2026-12-01T04:00:00.000Z");
    expect(isRecoveryEligible(new Date(now - ABANDONED_CART_GRACE_PERIOD_MS).toISOString(), now)).toBe(true);
    expect(isRecoveryEligible(new Date(now - ABANDONED_CART_GRACE_PERIOD_MS + 1).toISOString(), now)).toBe(false);
  });

  it("flags stock at two or fewer units", () => {
    expect(isLowStock(2)).toBe(true);
    expect(isLowStock(3)).toBe(false);
    expect(isLowStock(-1)).toBe(false);
  });

  it("only allows paid or delivered orders to submit a verified review", () => {
    expect(isReviewEligible("paid", "processing")).toBe(true);
    expect(isReviewEligible("pending", "delivered")).toBe(true);
    expect(isReviewEligible("pending", "processing")).toBe(false);
  });

  it("accepts PNG, JPG, or WEBP review photos up to five megabytes", () => {
    expect(isValidReviewPhoto("image/jpeg", MAX_REVIEW_PHOTO_BYTES)).toBe(true);
    expect(isValidReviewPhoto("image/webp", MAX_REVIEW_PHOTO_BYTES + 1)).toBe(false);
    expect(isValidReviewPhoto("image/svg+xml", 1024)).toBe(false);
  });
});