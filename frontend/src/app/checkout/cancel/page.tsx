"use client";

import Link from "next/link";

export default function CancelPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-red-50 p-6">
      <div className="max-w-lg w-full bg-white shadow-lg rounded-2xl p-8 text-center">
        <h1 className="text-3xl font-bold text-red-600">⚠️ Payment Cancelled</h1>
        <p className="mt-4 text-gray-600">
          Your donation wasn’t completed. You can try again anytime. Thank you.
        </p>
        <Link
          href="/"
          className="mt-6 inline-block bg-green-600 text-white px-6 py-3 rounded-xl hover:bg-green-700 transition"
        >
          🌱 Back to Garden
        </Link>
      </div>
    </main>
  );
}
