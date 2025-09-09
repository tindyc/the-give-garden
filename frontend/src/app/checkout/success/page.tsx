"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";

interface CheckoutSession {
  id: string;
  amount_total: number;
  donor_name?: string;
  donor_email?: string;
  plant_id?: string;
  plant_name?: string;
  charity_amount?: number;
  admin_fee?: number;
}

export default function SuccessPage() {
  const searchParams = useSearchParams();
  const session_id = searchParams.get("session_id");
  const [session, setSession] = useState<CheckoutSession | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (session_id) {
      fetch(`${process.env.NEXT_PUBLIC_API_URL}/checkout-session/${session_id}`)
        .then((res) => res.json())
        .then((data) => setSession(data))
        .catch((err) => console.error("❌ Failed to fetch session:", err))
        .finally(() => setLoading(false));
    }
  }, [session_id]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-green-50 p-8">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-8 text-center">
        <h1 className="text-3xl font-bold text-green-700 mb-4">🎉 Thank You!</h1>

        {loading ? (
          <p className="text-gray-600">Loading donation details...</p>
        ) : session ? (
          <>
            <p className="text-gray-700 mb-6 leading-relaxed">
              Your donation has been successfully processed.
              {session.plant_name && (
                <> As a thank-you, <strong>{session.plant_name}</strong> will be delivered soon 🌱</>
              )}
            </p>

            <div className="space-y-2 text-left bg-green-50 rounded-lg p-4 border border-green-200">
              {session.donor_name && (
                <p>
                  <strong>Donor:</strong> {session.donor_name}
                </p>
              )}
              {session.donor_email && (
                <p>
                  <strong>Email:</strong> {session.donor_email}
                </p>
              )}
              <p>
                <strong>Total Amount:</strong>{" "}
                {session.amount_total
                  ? `£${(session.amount_total / 100).toFixed(2)}`
                  : "—"}
              </p>
              {session.charity_amount !== undefined && (
                <p>
                  <strong>Charity Portion:</strong>{" "}
                  £{(session.charity_amount / 100).toFixed(2)}
                </p>
              )}
              {session.admin_fee !== undefined && (
                <p>
                  <strong>Admin & Delivery Fee:</strong>{" "}
                  £{(session.admin_fee / 100).toFixed(2)}
                </p>
              )}
            </div>
          </>
        ) : (
          <p className="text-red-600">❌ Could not load donation details.</p>
        )}

        <Link
          href="/"
          className="mt-6 inline-block bg-green-600 text-white font-semibold px-6 py-3 rounded-xl shadow-lg hover:bg-green-700 transition"
        >
          🌱 Back to Garden
        </Link>
      </div>
    </main>
  );
}
