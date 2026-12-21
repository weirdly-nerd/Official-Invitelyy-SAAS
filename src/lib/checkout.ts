interface RazorpayWindow extends Window {
  Razorpay?: new (options: Record<string, unknown>) => { open: () => void; on: (event: string, cb: () => void) => void };
}

interface CheckoutParams {
  invitationId: string;
  userName?: string;
  userEmail?: string;
  onSuccess: () => void;
  onError: (msg: string) => void;
  onDismiss?: () => void;
}

/** Opens Razorpay checkout for one invitation; the server sets the price. */
export async function startCheckout({ invitationId, userName, userEmail, onSuccess, onError, onDismiss }: CheckoutParams): Promise<void> {
  try {
    const orderRes = await fetch("/api/payments/order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ invitationId }),
    });
    const order = (await orderRes.json()) as { orderId?: string; amount?: number; currency?: string; keyId?: string; error?: string };
    if (!orderRes.ok) throw new Error(order.error || "Could not start payment");

    const Razorpay = (window as RazorpayWindow).Razorpay;
    if (!Razorpay) throw new Error("The payment window didn't load. Refresh the page and try again.");

    const rzp = new Razorpay({
      key: order.keyId,
      amount: order.amount,
      currency: order.currency,
      name: "Invitelyy",
      description: "Digital wedding invitation",
      order_id: order.orderId,
      prefill: { name: userName || "", email: userEmail || "" },
      theme: { color: "#352B27" },
      modal: { ondismiss: () => onDismiss?.() },
      handler: async (response: Record<string, string>) => {
        const verifyRes = await fetch("/api/payments/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
          }),
        });
        const verifyData = (await verifyRes.json()) as { success?: boolean; error?: string };
        if (verifyRes.ok && verifyData.success) onSuccess();
        else onError(verifyData.error || "Payment verification failed");
      },
    });
    rzp.open();
  } catch (err: unknown) {
    onError(err instanceof Error ? err.message : "Payment failed");
  }
}
