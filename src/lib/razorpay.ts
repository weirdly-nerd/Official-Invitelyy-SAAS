import Razorpay from "razorpay";

let client: Razorpay | null = null;

/** Created on first use so builds and pages without payments don't need keys. */
export function getRazorpay(): Razorpay {
  if (client) return client;
  const key_id = process.env.RAZORPAY_KEY_ID;
  const key_secret = process.env.RAZORPAY_KEY_SECRET;
  if (!key_id || !key_secret) throw new Error("Payments are not configured (RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET missing).");
  client = new Razorpay({ key_id, key_secret });
  return client;
}
