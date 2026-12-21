export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-16">
      <h1 className="text-3xl font-bold text-foreground mb-2">Privacy Policy</h1>
      <p className="text-foreground/50 mb-8">Last updated: December 2026</p>

      <div className="prose prose-sm max-w-none text-foreground/70 space-y-6">
        <section>
          <h2 className="text-xl font-semibold text-foreground">1. Introduction</h2>
          <p>Welcome to Invitelyy (&ldquo;we,&rdquo; &ldquo;our,&rdquo; or &ldquo;us&rdquo;). We are committed to protecting your personal information and your right to privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you visit our website and use our services.</p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground">2. Information We Collect</h2>
          <h3 className="text-lg font-medium text-foreground">Personal Information</h3>
          <p>When you register for an account, we may collect:</p>
          <ul className="list-disc ml-6 space-y-1">
            <li>Name and email address</li>
            <li>Phone number</li>
            <li>Wedding and event details you provide</li>
            <li>Guest information (names, RSVP responses, wishes)</li>
            <li>Payment information (processed securely through Razorpay)</li>
          </ul>

          <h3 className="text-lg font-medium text-foreground mt-4">Automatically Collected Information</h3>
          <ul className="list-disc ml-6 space-y-1">
            <li>IP address and browser type</li>
            <li>Pages visited and time spent on pages</li>
            <li>Device information</li>
            <li>Cookies and similar tracking technologies</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground">3. How We Use Your Information</h2>
          <ul className="list-disc ml-6 space-y-1">
            <li>To create and manage your account</li>
            <li>To generate and host your digital wedding invitations</li>
            <li>To process RSVP responses and wishes from your guests</li>
            <li>To process payments and transactions</li>
            <li>To send you service-related communications</li>
            <li>To improve our services and user experience</li>
            <li>To comply with legal obligations</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground">4. Sharing Your Information</h2>
          <p>We do not sell your personal information. We may share information with:</p>
          <ul className="list-disc ml-6 space-y-1">
            <li><strong>Service Providers:</strong> Third-party services that help us operate (payment processing, hosting, analytics)</li>
            <li><strong>Your Guests:</strong> Information you choose to include in your invitation is visible to anyone with the invitation link</li>
            <li><strong>Legal Requirements:</strong> When required by law or to protect our rights</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground">5. Data Storage and Security</h2>
          <p>Your data is stored securely using industry-standard encryption. We use MongoDB for data storage and Cloudflare for content delivery and security. While we implement strong safeguards, no method of electronic storage is 100% secure.</p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground">6. Your Rights</h2>
          <p>You have the right to:</p>
          <ul className="list-disc ml-6 space-y-1">
            <li>Access your personal data</li>
            <li>Correct inaccurate data</li>
            <li>Delete your account and associated data</li>
            <li>Export your data</li>
            <li>Opt out of marketing communications</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground">7. Cookies</h2>
          <p>We use essential cookies for authentication and session management. We may use analytics cookies to understand how visitors interact with our website. You can control cookie preferences through your browser settings.</p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground">8. Third-Party Services</h2>
          <p>Our service integrates with third-party providers including Razorpay for payments and Cloudflare for content delivery. These services have their own privacy policies, and we encourage you to review them.</p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground">9. Children&apos;s Privacy</h2>
          <p>Our services are not intended for individuals under the age of 18. We do not knowingly collect personal information from children.</p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground">10. Changes to This Policy</h2>
          <p>We may update this Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on this page and updating the &ldquo;Last updated&rdquo; date.</p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground">11. Contact Us</h2>
          <p>If you have any questions about this Privacy Policy, please contact us at:</p>
          <p className="font-medium">Email: info@invitelyy.com</p>
        </section>
      </div>
    </div>
  );
}
