// src/app/privacy/page.tsx
"use client";

import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";

export default function PrivacyPage() {
  return (
    <main className="w-full overflow-x-hidden relative bg-[#f8f5f0]">
      <Navbar />
      <Sidebar />

      <section className="min-h-screen text-black px-6 md:px-12 pt-32 pb-20 md:ml-14">
        <div className="max-w-4xl mx-auto bg-white shadow-lg rounded-2xl p-8 md:p-12">
          <h1 className="text-3xl md:text-4xl font-bold mb-6 text-center">Privacy Policy</h1>
          <p className="mb-6 text-gray-700 text-lg leading-relaxed text-center">
            The Give Garden respects your privacy. This policy explains how we
            use and protect your information in line with UK GDPR.
          </p>

          {/* Section 1 */}
          <h2 className="text-2xl font-semibold mt-8 mb-3">1. Information We Collect</h2>
          <p className="mb-4 text-gray-700 leading-relaxed">
            We collect the information needed to process your donation and
            deliver your plant. This may include:
          </p>
          <ul className="list-disc list-inside mb-4 space-y-2 text-gray-700">
            <li>Your name, email address, and postal address</li>
            <li>Recipient name and address (if sending as a gift)</li>
            <li>Donation details (amount, currency, donation status)</li>
          </ul>
          <p className="mb-4 text-gray-700 leading-relaxed">
            These details are stored securely in our database (Supabase) for
            order fulfilment and record-keeping.
          </p>
          <p className="mb-4 text-gray-700 leading-relaxed">
            We do not store your payment card details. All card payments are
            processed securely by Stripe.
          </p>

          {/* Section 2 */}
          <h2 className="text-2xl font-semibold mt-8 mb-3">2. How We Use Your Information</h2>
          <p className="mb-4 text-gray-700 leading-relaxed">
            Your details are used solely for:
          </p>
          <ul className="list-disc list-inside mb-4 space-y-2 text-gray-700">
            <li>Processing donations and generating receipts</li>
            <li>Delivering plants to you or your gift recipient</li>
            <li>Sending donation confirmations and support emails</li>
          </ul>
          <p className="mb-4 text-gray-700 leading-relaxed">
            We never sell or share your data with third parties for marketing
            purposes.
          </p>

          {/* Section 3 */}
          <h2 className="text-2xl font-semibold mt-8 mb-3">3. Data Storage</h2>
          <p className="mb-4 text-gray-700 leading-relaxed">
            Your personal information is stored securely in Supabase and is only
            retained for as long as necessary to fulfil your order and comply
            with basic record-keeping. Payment information is handled entirely by
            Stripe — we do not store or see your card details.
          </p>

          {/* Section 4 */}
          <h2 className="text-2xl font-semibold mt-8 mb-3">4. Your Rights</h2>
          <p className="mb-4 text-gray-700 leading-relaxed">
            You have the right to request access, correction, or deletion of
            your data at any time. To exercise your rights, contact us at{" "}
            <a
              href="mailto:support@thegivegarden.com"
              className="text-green-700 font-medium underline"
            >
              support@thegivegarden.com
            </a>
            .
          </p>

          {/* Section 5 */}
          <h2 className="text-2xl font-semibold mt-8 mb-3">5. Cookies</h2>
          <p className="mb-4 text-gray-700 leading-relaxed">
            If we use cookies (e.g., Google Analytics), we will display a cookie
            banner asking for your consent. Cookies help us understand how our
            website is used and improve your experience.
          </p>

          {/* Last Updated */}
          <p className="mt-10 text-sm text-gray-500 text-center">
            Last updated: August 2025
          </p>
        </div>
      </section>
    </main>
  );
}
