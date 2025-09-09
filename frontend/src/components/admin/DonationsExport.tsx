"use client";

import { useEffect, useState } from "react";
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs";

interface Donation {
  id: number;
  plant_id: number | null;
  plant_name?: string;
  donor_name: string | null;
  donor_email: string | null;
  donor_street: string | null;
  donor_city: string | null;
  donor_postcode: string | null;
  donor_country: string | null;
  total_amount: number;
  charity_amount: number;
  admin_fee: number;
  currency: string;
  status: string;
  is_gift: boolean;
  recipient_name: string | null;
  recipient_street: string | null;
  recipient_city: string | null;
  recipient_postcode: string | null;
  recipient_country: string | null;
  gift_message: string | null;
  delivery_status?: string;
  created_at: string;
}

export default function DonationsExport() {
  const [donations, setDonations] = useState<Donation[]>([]);
  const [loading, setLoading] = useState(true);

  const supabase = createClientComponentClient();

  // --- Fetch donations ---
  const fetchDonations = async () => {
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) {
        setDonations([]);
        setLoading(false);
        return;
      }

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/donations`, {
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      });

      if (res.ok) {
        const data = await res.json();
        setDonations(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error("❌ Error fetching donations", err);
      setDonations([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDonations();
  }, []);

  // --- Export CSV ---
  const exportToCSV = () => {
    if (donations.length === 0) return;

    const headers = [
      "ID",
      "Plant",
      "Donor Name",
      "Donor Email",
      "Donor Address",
      "Total Amount",
      "Charity Amount",
      "Admin Fee",
      "Currency",
      "Payment Status",
      "Recipient",
      "Recipient Address",
      "Gift Message",
      "Delivery Status",
      "Date",
    ];

    const rows = donations.map((d) => [
      d.id,
      d.plant_name || d.plant_id || "—",
      d.donor_name || "Anonymous",
      d.donor_email || "—",
      `${d.donor_street || ""}, ${d.donor_city || ""}, ${d.donor_postcode || ""}, ${d.donor_country || ""}`,
      (d.total_amount / 100).toFixed(2),
      (d.charity_amount / 100).toFixed(2),
      (d.admin_fee / 100).toFixed(2),
      d.currency,
      d.status,
      d.is_gift ? d.recipient_name || "" : "—",
      d.is_gift
        ? `${d.recipient_street || ""}, ${d.recipient_city || ""}, ${d.recipient_postcode || ""}, ${d.recipient_country || ""}`
        : "—",
      d.gift_message || "",
      d.delivery_status || "pending",
      new Date(d.created_at).toLocaleString(),
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers, ...rows].map((e) => e.join(",")).join("\n");

    const link = document.createElement("a");
    link.setAttribute("href", encodeURI(csvContent));
    link.setAttribute("download", "donations_export.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-xl font-semibold text-green-700 mb-4">
        📤 Export Donations
      </h2>

      {loading ? (
        <p>Loading donations...</p>
      ) : (
        <button
          onClick={exportToCSV}
          className="px-6 py-3 bg-green-600 text-white font-semibold rounded-lg shadow hover:bg-green-700"
        >
          Download CSV
        </button>
      )}
    </div>
  );
}
