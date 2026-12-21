export default function RefundPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-16">
      <h1 className="text-3xl font-bold text-foreground mb-2">Refund & Cancellation Policy</h1>
      <p className="text-foreground/50 mb-8">Last updated: December 2026</p>

      <div className="prose prose-sm max-w-none text-foreground/70 space-y-6">
        <section>
          <h2 className="text-xl font-semibold text-foreground">1. Overview</h2>
          <p>At Invitelyy, we strive to provide high-quality digital wedding invitation services. This policy outlines our refund and cancellation terms for all purchases made through our platform.</p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground">2. Single Invitation Purchases</h2>
          <ul className="list-disc ml-6 space-y-1">
            <li><strong>Before Publishing:</strong> If you have purchased a single invitation plan but have not yet published your invitation, you may request a full refund within 7 days of purchase.</li>
            <li><strong>After Publishing:</strong> Once your invitation has been published (set to live), no refund will be provided as the service has been fully rendered.</li>
            <li><strong>Technical Issues:</strong> If you experience technical issues that prevent your invitation from functioning properly, we will first attempt to resolve the issue. If we cannot resolve it, a full refund will be provided.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground">3. Business Plan Subscriptions</h2>
          <ul className="list-disc ml-6 space-y-1">
            <li><strong>Monthly Plans:</strong> You may cancel your monthly subscription at any time. The cancellation will take effect at the end of your current billing period. No refund will be provided for the current month.</li>
            <li><strong>Yearly Plans:</strong> You may request a pro-rated refund within the first 30 days of purchase if no invitations have been published. After 30 days or after publishing any invitation, no refund will be provided.</li>
            <li><strong>Cancellation:</strong> Upon cancellation, your existing live invitations will remain active until the end of the paid period. After that, they will be archived.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground">4. How to Request a Refund</h2>
          <p>To request a refund, please contact us with:</p>
          <ul className="list-disc ml-6 space-y-1">
            <li>Your registered email address</li>
            <li>Order/transaction ID</li>
            <li>Reason for the refund request</li>
          </ul>
          <p>Send your request to <strong>info@invitelyy.com</strong>. We will respond within 2-3 business days.</p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground">5. Refund Processing</h2>
          <ul className="list-disc ml-6 space-y-1">
            <li>Approved refunds will be processed within 5-7 business days.</li>
            <li>Refunds will be credited to the original payment method used for the purchase.</li>
            <li>Bank processing times may vary; please allow up to 10 business days for the refund to appear in your account.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground">6. Non-Refundable Situations</h2>
          <ul className="list-disc ml-6 space-y-1">
            <li>Invitations that have been published and shared with guests</li>
            <li>Subscriptions past the eligible refund period</li>
            <li>Accounts terminated due to violation of Terms of Service</li>
            <li>Change of mind after the refund eligibility period</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground">7. Disputes</h2>
          <p>If you are not satisfied with our refund decision, you may escalate the matter by contacting us at info@invitelyy.com. We will work with you to reach a fair resolution.</p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground">8. Contact Us</h2>
          <p>For refund-related queries:</p>
          <p className="font-medium">Email: info@invitelyy.com</p>
        </section>
      </div>
    </div>
  );
}
