// src/app/terms/page.tsx
"use client";

import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";

export default function TermsPage() {
  return (
    <main className="w-full overflow-x-hidden relative bg-[#f8f5f0]">
      <Navbar />
      <Sidebar />

      <section className="min-h-screen text-black px-6 md:px-12 pt-32 pb-20 md:ml-14">
        <div className="max-w-4xl mx-auto bg-white shadow-lg rounded-2xl p-8 md:p-12">
          <h1 className="text-3xl md:text-4xl font-bold mb-6 text-center">Terms & Conditions</h1>
          <p className="mb-6 text-gray-700 text-lg leading-relaxed text-center">
            Welcome to The Give Garden 🌱. By using our website and making a donation,
            you agree to the following terms:
          </p>

          <h2 className="text-2xl font-semibold mt-8 mb-3">1. Donations</h2>
          <p className="mb-4 text-gray-700 leading-relaxed">
            A minimum of £5 is charged per order to cover delivery and packaging costs.
            Any donation amount above this is transferred directly to the chosen charity
            via Stripe Connect. We do not retain any part of the charitable donation.
          </p>

          <h2 className="text-2xl font-semibold mt-8 mb-3">2. Delivery</h2>
          <p className="mb-4 text-gray-700 leading-relaxed">
            Plants are grown and packed with care. We use Royal Mail and other couriers
            that permit the shipping of live plants. Delivery times may vary depending
            on location and weather conditions.
          </p>

          <h2 className="text-2xl font-semibold mt-8 mb-3">3. Your Responsibilities</h2>
          <p className="mb-4 text-gray-700 leading-relaxed">
            You agree to provide accurate delivery information. The Give Garden cannot
            be held responsible for failed deliveries caused by incorrect addresses
            provided by the donor.
          </p>

          <h2 className="text-2xl font-semibold mt-8 mb-3">4. Legal Compliance</h2>
          <p className="mb-4 text-gray-700 leading-relaxed">
            We comply with UK consumer law, plant health regulations, and fundraising
            standards. All plants sent are common, safe species suitable for UK delivery.
          </p>

          <p className="mt-10 text-sm text-gray-500 text-center">
            Last updated: August 2025
          </p>
        </div>
      </section>
    </main>
  );
}
