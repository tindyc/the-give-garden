"use client";

import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";

export default function RefundPage() {
  return (
    <main className="w-full overflow-x-hidden relative bg-[#f8f5f0]">
      <Navbar />
      <Sidebar />

      <section className="min-h-screen text-black px-6 md:px-12 pt-32 pb-20 md:ml-14">
        <div className="max-w-4xl mx-auto bg-white shadow-lg rounded-2xl p-8 md:p-12">
          <h1 className="text-3xl md:text-4xl font-bold mb-6 text-center">
            Refund & Returns Policy
          </h1>
          <p className="mb-6 text-gray-700 text-lg leading-relaxed text-center">
            At The Give Garden, we want every donation and plant gift to bring joy 🌱.
            If something goes wrong, here’s how we handle refunds and replacements:
          </p>

          <h2 className="text-2xl font-semibold mt-8 mb-3">1. Delivery Issues</h2>
          <p className="mb-4 text-gray-700 leading-relaxed">
            If your plant arrives damaged or dead, please contact us within 7 days
            of delivery at support@thegivegarden.com with a photo. We will offer a
            free replacement or refund of the £5 delivery charge.
          </p>

          <h2 className="text-2xl font-semibold mt-8 mb-3">2. Donations</h2>
          <p className="mb-4 text-gray-700 leading-relaxed">
            Please note that charitable donations are non-refundable. Only the £5
            delivery/admin charge may be refunded in the event of a failed delivery.
          </p>

          <h2 className="text-2xl font-semibold mt-8 mb-3">3. Cancellations</h2>
          <p className="mb-4 text-gray-700 leading-relaxed">
            Orders can be cancelled within 24 hours of placing them, provided the
            plant has not already been dispatched.
          </p>

          <h2 className="text-2xl font-semibold mt-8 mb-3">4. Contact Us</h2>
          <p className="mb-4 text-gray-700 leading-relaxed">
            For refund or replacement requests, please email us at{" "}
            <a
              href="mailto:support@thegivegarden.com"
              className="text-green-700 underline"
            >
              support@thegivegarden.com
            </a>
            .
          </p>

          <p className="mt-10 text-sm text-gray-500 text-center">
            Last updated: August 2025
          </p>
        </div>
      </section>
    </main>
  );
}
