import type { CartType } from "@/types";

export function newestCart(current: CartType | undefined, incoming: CartType): CartType {
  if (current && current.customer_id === incoming.customer_id && current.version > incoming.version) {
    return current;
  }
  return incoming;
}
