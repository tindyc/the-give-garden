"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";

interface Plant {
  id: number;
  name: string;
  image_url: string;
}

const CountrySelect = ({
  value,
  onChange,
  id,
  error,
}: {
  value: string;
  onChange: (val: string) => void;
  id: string;
  error?: string;
}) => (
  <div>
    <select
      id={id}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`mt-1 w-full border rounded-lg px-3 py-2 text-black ${
        error ? "border-red-500" : "border-gray-300"
      }`}
      required
    >
      <option value="">-- Select Country --</option>
      <option value="GB">🇬🇧 United Kingdom</option>
      <option value="US">🇺🇸 United States</option>
      <option value="CA">🇨🇦 Canada</option>
      <option value="FR">🇫🇷 France</option>
      <option value="DE">🇩🇪 Germany</option>
      <option value="IT">🇮🇹 Italy</option>
      <option value="ES">🇪🇸 Spain</option>
      <option value="NL">🇳🇱 Netherlands</option>
      <option value="OTHER">🌍 Other</option>
    </select>
    {error && <p className="text-red-600 text-xs mt-1">{error}</p>}
  </div>
);

export default function CheckoutPage() {
  const params = useParams();
  const plantId = Array.isArray(params?.id) ? params.id[0] : params?.id;

  const [plant, setPlant] = useState<Plant | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Errors state
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // form state
  const [donation, setDonation] = useState(1); // donation portion only
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [street, setStreet] = useState("");
  const [city, setCity] = useState("");
  const [postcode, setPostcode] = useState("");
  const [country, setCountry] = useState("");

  const [isGift, setIsGift] = useState(false);
  const [recipientName, setRecipientName] = useState("");
  const [recipientStreet, setRecipientStreet] = useState("");
  const [recipientCity, setRecipientCity] = useState("");
  const [recipientPostcode, setRecipientPostcode] = useState("");
  const [recipientCountry, setRecipientCountry] = useState("");
  const [giftMessage, setGiftMessage] = useState("");

  // Fixed admin fee
  const adminFee = 5;
  const total = donation + adminFee;

  useEffect(() => {
    if (plantId) {
      fetch(`${process.env.NEXT_PUBLIC_API_URL}/plants/${plantId}`)
        .then((res) => res.json())
        .then((data) => setPlant(data))
        .catch((err) => console.error("❌ Failed to load plant:", err))
        .finally(() => setLoading(false));
    }
  }, [plantId]);

  const validateEmail = (email: string) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const validatePostcode = (postcode: string) =>
    /^[A-Z]{1,2}\d[A-Z\d]? ?\d[A-Z]{2}$/i.test(postcode.trim());

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (donation < 1) errors.donation = "Minimum donation is £1.";
    if (!name.trim()) errors.name = "Full name is required.";
    if (!email.trim()) errors.email = "Email is required.";
    else if (!validateEmail(email)) errors.email = "Invalid email address.";
    if (!street.trim()) errors.street = "Street is required.";
    if (!city.trim()) errors.city = "City is required.";
    if (!postcode.trim()) errors.postcode = "Postcode is required.";
    else if (!validatePostcode(postcode)) errors.postcode = "Invalid UK postcode.";
    if (!country) errors.country = "Country is required.";

    if (isGift) {
      if (!recipientName.trim()) errors.recipientName = "Recipient name is required.";
      if (!recipientStreet.trim()) errors.recipientStreet = "Street is required.";
      if (!recipientCity.trim()) errors.recipientCity = "City is required.";
      if (!recipientPostcode.trim()) errors.recipientPostcode = "Postcode is required.";
      else if (!validatePostcode(recipientPostcode))
        errors.recipientPostcode = "Invalid UK postcode.";
      if (!recipientCountry) errors.recipientCountry = "Country is required.";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleDonate = async () => {
    if (!validateForm()) return;

    setSubmitting(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/create-checkout-session`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-CSRF-Token": Math.random().toString(36).substring(2),
          },
          body: JSON.stringify({
            plant_id: plant?.id,
            amount: total * 100, // send total (donation + admin fee) in pence
            donor: { name, email, street, city, postcode, country },
            gift: isGift
              ? {
                  recipientName,
                  recipientStreet,
                  recipientCity,
                  recipientPostcode,
                  recipientCountry,
                  giftMessage,
                }
              : null,
          }),
        }
      );
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        setFormErrors({ general: "Could not start checkout session." });
      }
    } catch (err) {
      console.error("❌ Checkout error:", err);
      setFormErrors({ general: "Something went wrong, please try again." });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <p className="text-center mt-10 text-black">Loading checkout…</p>;
  if (!plant)
    return <p className="text-center mt-10 text-red-600">❌ Could not find this plant</p>;

  return (
    <main className="w-full overflow-x-hidden relative bg-[#f8f5f0]">
      <Navbar />
      <Sidebar />

      <section className="min-h-screen text-black px-6 md:px-12 pt-32 pb-28 md:ml-14">
        <div className="max-w-6xl mx-auto bg-white rounded-2xl shadow-lg p-8 md:p-12">
          {/* Title */}
          <h1 className="text-2xl md:text-3xl font-bold mb-6 text-center">
            Bring {plant.name} home
          </h1>

          {/* Transparency message */}
          <div className="mb-8 text-base leading-relaxed text-center text-gray-700">
            <p>
              💚 Every order includes a fixed <strong>£5 admin & delivery fee</strong>.
              This covers packaging, postage and running costs.
            </p>
            <p className="mt-3">
              Everything you give above that goes <strong>directly to charity</strong> 💚
            </p>
          </div>

          {formErrors.general && (
            <p className="mb-6 text-center text-red-600 font-medium">
              {formErrors.general}
            </p>
          )}

          {/* Donation form */}
          <div className="space-y-6">
            {/* Admin Fee (fixed) */}
            <div>
              <label className="block text-sm font-medium">Admin & Delivery Fee</label>
              <input
                type="number"
                value={adminFee}
                disabled
                className="mt-1 w-full border rounded-lg px-3 py-2 text-black bg-gray-100 cursor-not-allowed"
              />
              <p className="text-xs text-gray-500 mt-1">
                This fee is fixed and covers packaging and delivery.
              </p>
            </div>

            {/* Donation Amount */}
            <div>
              <label className="block text-sm font-medium">
                Your Donation to Charity (min £1)
              </label>
              <input
                type="number"
                min={1}
                value={donation}
                onChange={(e) => setDonation(Number(e.target.value))}
                className={`mt-1 w-full border rounded-lg px-3 py-2 text-black ${
                  formErrors.donation ? "border-red-500" : "border-gray-300"
                }`}
              />
              {formErrors.donation && (
                <p className="text-red-600 text-xs mt-1">{formErrors.donation}</p>
              )}
            </div>

            {/* Total */}
            <div className="flex justify-between items-center font-semibold text-lg border-t pt-3">
              <span>Total</span>
              <span>£{total}</span>
            </div>

            {/* Donor Info */}
            <div className="space-y-4">
              <h2 className="text-lg font-semibold mb-2">Your Details</h2>
              <div>
                <label className="block text-sm font-medium">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={`mt-1 w-full border rounded-lg px-3 py-2 text-black ${
                    formErrors.name ? "border-red-500" : "border-gray-300"
                  }`}
                />
                {formErrors.name && <p className="text-red-600 text-xs mt-1">{formErrors.name}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`mt-1 w-full border rounded-lg px-3 py-2 text-black ${
                    formErrors.email ? "border-red-500" : "border-gray-300"
                  }`}
                />
                {formErrors.email && <p className="text-red-600 text-xs mt-1">{formErrors.email}</p>}
              </div>

              <fieldset className="border border-gray-300 p-3 rounded-lg">
                <legend className="text-sm font-semibold">Full Address</legend>
                <input
                  type="text"
                  placeholder="Street"
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  className={`mt-1 w-full border rounded-lg px-3 py-2 text-black mb-2 ${
                    formErrors.street ? "border-red-500" : "border-gray-300"
                  }`}
                />
                {formErrors.street && <p className="text-red-600 text-xs mt-1">{formErrors.street}</p>}

                <input
                  type="text"
                  placeholder="City"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className={`mt-1 w-full border rounded-lg px-3 py-2 text-black mb-2 ${
                    formErrors.city ? "border-red-500" : "border-gray-300"
                  }`}
                />
                {formErrors.city && <p className="text-red-600 text-xs mt-1">{formErrors.city}</p>}

                <input
                  type="text"
                  placeholder="Postcode"
                  value={postcode}
                  onChange={(e) => setPostcode(e.target.value)}
                  className={`mt-1 w-full border rounded-lg px-3 py-2 text-black mb-2 ${
                    formErrors.postcode ? "border-red-500" : "border-gray-300"
                  }`}
                />
                {formErrors.postcode && <p className="text-red-600 text-xs mt-1">{formErrors.postcode}</p>}

                <CountrySelect
                  id="donorCountry"
                  value={country}
                  onChange={setCountry}
                  error={formErrors.country}
                />
              </fieldset>

              {/* Gift toggle */}
              <div className="flex items-center gap-2 mt-4">
                <input
                  type="checkbox"
                  id="isGift"
                  checked={isGift}
                  onChange={(e) => setIsGift(e.target.checked)}
                />
                <label htmlFor="isGift" className="text-sm">This is a gift for someone else</label>
              </div>
            </div>

            {/* Gift Info */}
            {isGift && (
              <div className="space-y-3 border border-gray-300 rounded-lg p-4 bg-[#f8f5f0] self-start">
                <h2 className="text-lg font-semibold mb-2">Gift Recipient</h2>
                <input
                  type="text"
                  placeholder="Recipient Name"
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  className={`w-full border rounded-lg px-3 py-2 text-black ${
                    formErrors.recipientName ? "border-red-500" : "border-gray-300"
                  }`}
                />
                {formErrors.recipientName && <p className="text-red-600 text-xs mt-1">{formErrors.recipientName}</p>}

                <input
                  type="text"
                  placeholder="Street"
                  value={recipientStreet}
                  onChange={(e) => setRecipientStreet(e.target.value)}
                  className={`w-full border rounded-lg px-3 py-2 text-black ${
                    formErrors.recipientStreet ? "border-red-500" : "border-gray-300"
                  }`}
                />
                {formErrors.recipientStreet && <p className="text-red-600 text-xs mt-1">{formErrors.recipientStreet}</p>}

                <input
                  type="text"
                  placeholder="City"
                  value={recipientCity}
                  onChange={(e) => setRecipientCity(e.target.value)}
                  className={`w-full border rounded-lg px-3 py-2 text-black ${
                    formErrors.recipientCity ? "border-red-500" : "border-gray-300"
                  }`}
                />
                {formErrors.recipientCity && <p className="text-red-600 text-xs mt-1">{formErrors.recipientCity}</p>}

                <input
                  type="text"
                  placeholder="Postcode"
                  value={recipientPostcode}
                  onChange={(e) => setRecipientPostcode(e.target.value)}
                  className={`w-full border rounded-lg px-3 py-2 text-black ${
                    formErrors.recipientPostcode ? "border-red-500" : "border-gray-300"
                  }`}
                />
                {formErrors.recipientPostcode && <p className="text-red-600 text-xs mt-1">{formErrors.recipientPostcode}</p>}

                <CountrySelect
                  id="recipientCountry"
                  value={recipientCountry}
                  onChange={setRecipientCountry}
                  error={formErrors.recipientCountry}
                />

                <textarea
                  placeholder="Gift Message (optional)"
                  value={giftMessage}
                  onChange={(e) => setGiftMessage(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-black min-h-[120px]"
                  rows={4}
                />
              </div>
            )}

            {/* Submit */}
            <button
              type="button"
              onClick={handleDonate}
              disabled={submitting}
              className="w-full bg-black text-white font-semibold px-6 py-3 rounded-xl shadow-lg hover:bg-gray-800 transition disabled:opacity-50"
            >
              {submitting ? "Processing…" : "💚 Proceed to Checkout"}
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
