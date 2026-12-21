interface RazorpayWindow extends Window {
  Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
}

interface CheckoutParams {
  templateId?: string;
  plan?: string;
  invitationId?: string;
  userName?: string;
  userEmail?: string;
  onSuccess: () => void;
  onError: (msg: string) => void;
}

export async function startCheckout(params: CheckoutParams) {
  const { templateId, plan, invitationId, userName, userEmail, onSuccess, onError } = params;

  try {
    const orderRes = await fetch("/api/payments/order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ templateId, plan, invitationId }),
    });
    const order = await orderRes.json();
    if (!orderRes.ok) throw new Error(order.error || "Could not start payment");

    const Razorpay = (window as RazorpayWindow).Razorpay;
    if (!Razorpay) throw new Error("Payment library not loaded. Refresh and try again.");

    const rzp = new Razorpay({
      key: order.keyId,
      amount: order.amount,
      currency: order.currency,
      name: "Invitelyy",
      description: plan ? `Invitelyy ${plan} plan` : "Digital Wedding Invitation",
      order_id: order.orderId,
      prefill: { name: userName || "", email: userEmail || "" },
      theme: { color: "#e11d74" },
      handler: async (response: Record<string, string>) => {
        const verifyRes = await fetch("/api/payments/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
            plan,
            invitationId,
            amount: order.amount / 100,
          }),
        });
        const verifyData = await verifyRes.json();
        if (verifyRes.ok && verifyData.success) onSuccess();
        else onError(verifyData.error || "Payment verification failed");
      },
    });
    rzp.open();
  } catch (err: unknown) {
    onError(err instanceof Error ? err.message : "Payment failed");
  }
}
