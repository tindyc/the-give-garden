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

export default function DonationsTab() {
  const [donations, setDonations] = useState<Donation[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterText, setFilterText] = useState("");
  const [editingDonation, setEditingDonation] = useState<Donation | null>(null);
  const [message, setMessage] = useState("");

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

      if (!res.ok) {
        console.error("❌ Failed to fetch donations", await res.text());
        setDonations([]);
      } else {
        const data = await res.json();

        // ✅ sort newest first
        const sorted = Array.isArray(data)
          ? data.sort(
              (a, b) =>
                new Date(b.created_at).getTime() -
                new Date(a.created_at).getTime()
            )
          : [];

        setDonations(sorted);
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

  // --- Update donation ---
  const handleDonationUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDonation) return;

    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session) {
      setMessage("❌ Not authenticated");
      return;
    }

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/donations/${editingDonation.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({
            donor_name: editingDonation.donor_name,
            donor_email: editingDonation.donor_email,
            donor_street: editingDonation.donor_street,
            donor_city: editingDonation.donor_city,
            donor_postcode: editingDonation.donor_postcode,
            donor_country: editingDonation.donor_country,
            recipient_name: editingDonation.recipient_name,
            recipient_street: editingDonation.recipient_street,
            recipient_city: editingDonation.recipient_city,
            recipient_postcode: editingDonation.recipient_postcode,
            recipient_country: editingDonation.recipient_country,
            gift_message: editingDonation.gift_message,
            delivery_status: editingDonation.delivery_status,
          }),
        }
      );

      if (!response.ok) {
        const error = await response.json();
        setMessage(`❌ Error: ${error.detail || "Failed to update donation"}`);
        return;
      }

      setMessage("✅ Donation updated!");
      setEditingDonation(null);

      // refresh list
      await fetchDonations();
    } catch (err) {
      console.error("❌ Error updating donation", err);
      setMessage("❌ Error updating donation");
    }
  };

  // --- Filter donations ---
  const filteredDonations = donations.filter(
    (d) =>
      !filterText ||
      (d.plant_id && d.plant_id.toString().includes(filterText)) ||
      (d.plant_name && d.plant_name.toLowerCase().includes(filterText)) ||
      (d.donor_name && d.donor_name.toLowerCase().includes(filterText))
  );

  // --- Calculate totals ---
  const totalDonations = donations.reduce(
    (sum, d) => sum + (d.total_amount || 0),
    0
  );
  const totalCharity = donations.reduce(
    (sum, d) => sum + (d.charity_amount || 0),
    0
  );
  const totalAdmin = donations.reduce(
    (sum, d) => sum + (d.admin_fee || 0),
    0
  );

  const formatAmount = (pence?: number) =>
    typeof pence === "number" ? `£${(pence / 100).toFixed(2)}` : "—";

  return (
    <div>
      <h2 className="text-xl font-semibold text-green-600 mb-4">🎁 Donations</h2>

      {/* Totals summary */}
      <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg text-green-800">
        <p>
          <strong>Total Donations:</strong> {formatAmount(totalDonations)}
        </p>
        <p>
          <strong>Total to Charity:</strong> {formatAmount(totalCharity)}
        </p>
        <p>
          <strong>Total Admin & Delivery Fees:</strong> {formatAmount(totalAdmin)}
        </p>
      </div>

      {/* Filter input */}
      <div className="mb-4">
        <input
          type="text"
          placeholder="Filter by Plant ID, Name, or Donor..."
          onChange={(e) => setFilterText(e.target.value.toLowerCase())}
          className="w-full md:w-1/3 border rounded px-3 py-2"
        />
      </div>

      {loading ? (
        <p className="text-gray-600">Loading donations...</p>
      ) : filteredDonations.length === 0 ? (
        <p className="text-gray-600">No matching donations.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white rounded-lg shadow-md overflow-hidden">
            <thead className="bg-green-100 text-green-800">
              <tr>
                <th className="py-3 px-4 text-left">Plant</th>
                <th className="py-3 px-4 text-left">Donor Info</th>
                <th className="py-3 px-4 text-left">Recipient Info</th>
                <th className="py-3 px-4 text-left">Amounts</th>
                <th className="py-3 px-4 text-left">Payment Status</th>
                <th className="py-3 px-4 text-left">Delivery Status</th>
                <th className="py-3 px-4 text-left">Date</th>
                <th className="py-3 px-4 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredDonations.map((d) => (
                <tr key={d.id} className="border-t align-top">
                  <td className="py-2 px-4">{d.plant_name || d.plant_id || "—"}</td>
                  <td className="py-2 px-4 text-sm">
                    <strong>{d.donor_name || "Anonymous"}</strong>
                    <br />
                    {d.donor_email || "—"}
                    <br />
                    <span className="text-xs text-gray-600">
                      {d.donor_street}, {d.donor_city},{" "}
                      {d.donor_postcode}, {d.donor_country}
                    </span>
                  </td>
                  <td className="py-2 px-4 text-sm">
                    {d.is_gift ? (
                      <>
                        🎁 <strong>{d.recipient_name}</strong>
                        <br />
                        <span className="text-xs text-gray-600">
                          {d.recipient_street}, {d.recipient_city},{" "}
                          {d.recipient_postcode}, {d.recipient_country}
                        </span>
                        {d.gift_message && (
                          <div className="mt-1 italic text-gray-500">
                            💌 "{d.gift_message}"
                          </div>
                        )}
                      </>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="py-2 px-4 text-sm">
                    <div><strong>Total:</strong> {formatAmount(d.total_amount)}</div>
                    <div><strong>Charity:</strong> {formatAmount(d.charity_amount)}</div>
                    <div><strong>Admin Fee:</strong> {formatAmount(d.admin_fee)}</div>
                  </td>
                  <td className="py-2 px-4 capitalize">{d.status}</td>
                  <td className="py-2 px-4 capitalize">{d.delivery_status || "pending"}</td>
                  <td className="py-2 px-4">{new Date(d.created_at).toLocaleString()}</td>
                  <td className="py-2 px-4">
                    <button
                      onClick={() => setEditingDonation(d)}
                      className="px-3 py-1 rounded bg-yellow-500 text-white hover:bg-yellow-600"
                    >
                      ✏️ Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Edit donation modal */}
      {editingDonation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6">
            <h3 className="text-lg font-bold text-yellow-700 mb-4">
              ✏️ Edit Donation #{editingDonation.id}
            </h3>
            <form onSubmit={handleDonationUpdate} className="space-y-3">
              {/* Donor Info */}
              <h4 className="font-semibold text-green-700">Donor Info</h4>
              <input
                type="text"
                value={editingDonation.donor_name || ""}
                onChange={(e) =>
                  setEditingDonation({ ...editingDonation, donor_name: e.target.value })
                }
                className="w-full border rounded px-3 py-2"
                placeholder="Donor Name"
              />
              <input
                type="email"
                value={editingDonation.donor_email || ""}
                onChange={(e) =>
                  setEditingDonation({ ...editingDonation, donor_email: e.target.value })
                }
                className="w-full border rounded px-3 py-2"
                placeholder="Donor Email"
              />
              <input
                type="text"
                value={editingDonation.donor_street || ""}
                onChange={(e) =>
                  setEditingDonation({ ...editingDonation, donor_street: e.target.value })
                }
                className="w-full border rounded px-3 py-2"
                placeholder="Street"
              />
              <input
                type="text"
                value={editingDonation.donor_city || ""}
                onChange={(e) =>
                  setEditingDonation({ ...editingDonation, donor_city: e.target.value })
                }
                className="w-full border rounded px-3 py-2"
                placeholder="City"
              />
              <input
                type="text"
                value={editingDonation.donor_postcode || ""}
                onChange={(e) =>
                  setEditingDonation({ ...editingDonation, donor_postcode: e.target.value })
                }
                className="w-full border rounded px-3 py-2"
                placeholder="Postcode"
              />
              <input
                type="text"
                value={editingDonation.donor_country || ""}
                onChange={(e) =>
                  setEditingDonation({ ...editingDonation, donor_country: e.target.value })
                }
                className="w-full border rounded px-3 py-2"
                placeholder="Country"
              />

              {/* Recipient Info */}
              <h4 className="font-semibold text-green-700 mt-4">Recipient Info</h4>
              <input
                type="text"
                value={editingDonation.recipient_name || ""}
                onChange={(e) =>
                  setEditingDonation({ ...editingDonation, recipient_name: e.target.value })
                }
                className="w-full border rounded px-3 py-2"
                placeholder="Recipient Name"
              />
              <input
                type="text"
                value={editingDonation.recipient_street || ""}
                onChange={(e) =>
                  setEditingDonation({ ...editingDonation, recipient_street: e.target.value })
                }
                className="w-full border rounded px-3 py-2"
                placeholder="Street"
              />
              <input
                type="text"
                value={editingDonation.recipient_city || ""}
                onChange={(e) =>
                  setEditingDonation({ ...editingDonation, recipient_city: e.target.value })
                }
                className="w-full border rounded px-3 py-2"
                placeholder="City"
              />
              <input
                type="text"
                value={editingDonation.recipient_postcode || ""}
                onChange={(e) =>
                  setEditingDonation({ ...editingDonation, recipient_postcode: e.target.value })
                }
                className="w-full border rounded px-3 py-2"
                placeholder="Postcode"
              />
              <input
                type="text"
                value={editingDonation.recipient_country || ""}
                onChange={(e) =>
                  setEditingDonation({ ...editingDonation, recipient_country: e.target.value })
                }
                className="w-full border rounded px-3 py-2"
                placeholder="Country"
              />

              {/* Gift Message */}
              <textarea
                value={editingDonation.gift_message || ""}
                onChange={(e) =>
                  setEditingDonation({ ...editingDonation, gift_message: e.target.value })
                }
                className="w-full border rounded px-3 py-2"
                placeholder="Gift Message"
              />

              {/* Delivery Status */}
              <h4 className="font-semibold text-green-700 mt-4">Delivery Status</h4>
              <select
                value={editingDonation.delivery_status}
                onChange={(e) =>
                  setEditingDonation({ ...editingDonation, delivery_status: e.target.value })
                }
                className="w-full border rounded px-3 py-2"
              >
                <option value="pending">Pending</option>
                <option value="shipped">Shipped</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
              </select>

              <div className="flex justify-end gap-3 mt-4">
                <button
                  type="button"
                  onClick={() => setEditingDonation(null)}
                  className="px-4 py-2 bg-gray-400 text-white rounded-lg hover:bg-gray-500"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {message && (
        <p className="mt-6 text-center font-medium text-green-700">{message}</p>
      )}
    </div>
  );
}
