import { BASE_URL } from "@/api";
import axios from "axios";

export type ReviewSource = {
  title: string;
  url: string;
};

export type ProductReviewSummary = {
  product_id: string;
  summary: string;
  pros: string[];
  cons: string[];
  sources: ReviewSource[];
  fetched_at: string | null;
  updatedAt: string;
};

export type ReviewSummaryResponse = {
  reviewSummary: ProductReviewSummary | null;
};

export const getReviewSummary = async (
  productId: string
): Promise<ProductReviewSummary | null> => {
  const res = await axios.get<ReviewSummaryResponse>(
    `${BASE_URL}/products/${productId}/review-summary`
  );
  return res.data?.reviewSummary ?? null;
};
