// Stable for the same checkout intent across reloads and network retries.
export function getCheckoutKey(customerId: string, cartId: string, version: number, addressId: string, method: string) {
  const storageKey = "checkout:" + JSON.stringify([customerId, cartId, version, addressId, method]);
  const existing = localStorage.getItem(storageKey);
  if (existing) return existing;
  const key = crypto.randomUUID();
  localStorage.setItem(storageKey, key);
  return key;
}

export function clearCheckoutKey(customerId: string, cartId: string, version: number, addressId: string, method: string) {
  localStorage.removeItem("checkout:" + JSON.stringify([customerId, cartId, version, addressId, method]));
}
