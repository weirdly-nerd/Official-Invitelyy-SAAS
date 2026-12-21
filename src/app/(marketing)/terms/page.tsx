export default function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-16">
      <h1 className="text-3xl font-bold text-foreground mb-2">Terms of Service</h1>
      <p className="text-foreground/50 mb-8">Last updated: December 2026</p>

      <div className="prose prose-sm max-w-none text-foreground/70 space-y-6">
        <section>
          <h2 className="text-xl font-semibold text-foreground">1. Acceptance of Terms</h2>
          <p>By accessing or using Invitelyy (&ldquo;the Service&rdquo;), you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use the Service.</p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground">2. Description of Service</h2>
          <p>Invitelyy is a digital wedding invitation platform that allows users to create, customize, and share wedding invitations online. The Service includes invitation creation, RSVP management, wishes collection, and guest tracking features.</p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground">3. User Accounts</h2>
          <ul className="list-disc ml-6 space-y-1">
            <li>You must provide accurate and complete information when creating an account.</li>
            <li>You are responsible for maintaining the confidentiality of your account credentials.</li>
            <li>You are responsible for all activities that occur under your account.</li>
            <li>You must be at least 18 years old to use the Service.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground">4. Plans and Pricing</h2>
          <p>Invitelyy offers a single plan:</p>
          <ul className="list-disc ml-6 space-y-1">
            <li><strong>Single Invitation:</strong> One-time purchase for a single invitation website (&#8377;2,000), regardless of template chosen</li>
          </ul>
          <p>Prices are in Indian Rupees (INR) and are inclusive of applicable taxes unless stated otherwise. We reserve the right to change pricing with prior notice.</p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground">5. Payment Terms</h2>
          <ul className="list-disc ml-6 space-y-1">
            <li>All payments are processed securely through Razorpay.</li>
            <li>Subscription payments are charged at the beginning of each billing period.</li>
            <li>You authorize us to charge your selected payment method for the applicable fees.</li>
            <li>Failed payments may result in service interruption.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground">6. Invitation Content</h2>
          <ul className="list-disc ml-6 space-y-1">
            <li>You retain ownership of the content you upload to your invitations.</li>
            <li>You grant Invitelyy a non-exclusive license to host, display, and distribute your content solely for the purpose of providing the Service.</li>
            <li>You are solely responsible for ensuring that your content does not violate any laws or third-party rights.</li>
            <li>We reserve the right to remove content that violates these terms.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground">7. Invitation Duration</h2>
          <p>Live invitations remain active for 90 days from the date of publication for single-purchase plans. Business plan invitations remain active as long as the subscription is current. We may send reminders before expiration.</p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground">8. Prohibited Uses</h2>
          <p>You agree not to:</p>
          <ul className="list-disc ml-6 space-y-1">
            <li>Use the Service for any unlawful purpose</li>
            <li>Upload malicious code or attempt to interfere with the Service</li>
            <li>Impersonate another person or entity</li>
            <li>Use the Service to send spam or unsolicited communications</li>
            <li>Reverse-engineer or attempt to extract source code</li>
            <li>Resell or redistribute the Service without authorization</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground">9. Intellectual Property</h2>
          <p>The Service, including its design, templates, features, and code, is owned by Invitelyy and protected by intellectual property laws. You may not copy, modify, or distribute our templates or design elements.</p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground">10. Limitation of Liability</h2>
          <p>Invitelyy shall not be liable for any indirect, incidental, special, or consequential damages resulting from your use of the Service. Our total liability shall not exceed the amount you paid for the Service in the 12 months preceding the claim.</p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground">11. Termination</h2>
          <p>We may terminate or suspend your account at any time for violation of these terms. You may delete your account at any time through your dashboard settings. Upon termination, your invitation data will be deleted.</p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground">12. Governing Law</h2>
          <p>These Terms shall be governed by the laws of India. Any disputes shall be subject to the exclusive jurisdiction of the courts in India.</p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground">13. Contact Us</h2>
          <p>For questions about these Terms, contact us at:</p>
          <p className="font-medium">Email: info@invitelyy.com</p>
        </section>
      </div>
    </div>
  );
}
