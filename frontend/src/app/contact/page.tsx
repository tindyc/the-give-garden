"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";
import { FaInstagram, FaEnvelope } from "react-icons/fa";

export default function ContactPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    message: "",
    honeypot: "", // hidden field for spam bots
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const validateEmail = (email: string) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // --- Validation ---
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setError("❌ All fields are required.");
      return;
    }
    if (!validateEmail(form.email)) {
      setError("❌ Please enter a valid email address.");
      return;
    }
    if (form.honeypot) {
      setError("❌ Spam detected.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        setSuccess(true);
        setForm({ name: "", email: "", message: "", honeypot: "" });
      } else {
        setError("❌ Something went wrong, please try again.");
      }
    } catch (err) {
      console.error(err);
      setError("❌ Could not send message.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="w-full overflow-x-hidden relative bg-[#f8f5f0]">
      <Navbar />
      <Sidebar />

      <section className="min-h-screen text-black px-6 md:px-12 pt-32 pb-28 md:ml-14">
        <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-lg p-8 md:p-12">
          <h1 className="text-3xl md:text-4xl font-bold text-center mb-6">📩 Contact Us</h1>
          <p className="text-center text-gray-600 mb-8 text-lg leading-relaxed">
            We’d love to hear from you! Whether you’ve got a question, feedback, 
            or just want to say hi, drop us a message below. 🌱
          </p>

          {/* Contact Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Your Name"
              required
              className="w-full border rounded-md p-3 focus:outline-none focus:ring-2 focus:ring-green-500"
            />
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="Your Email"
              required
              className="w-full border rounded-md p-3 focus:outline-none focus:ring-2 focus:ring-green-500"
            />
            <textarea
              name="message"
              value={form.message}
              onChange={handleChange}
              placeholder="Your Message"
              rows={5}
              required
              className="w-full border rounded-md p-3 focus:outline-none focus:ring-2 focus:ring-green-500"
            ></textarea>

            {/* Honeypot (hidden from users) */}
            <input
              type="text"
              name="honeypot"
              value={form.honeypot}
              onChange={handleChange}
              style={{ display: "none" }}
              tabIndex={-1}
              autoComplete="off"
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-black text-white font-semibold py-3 rounded-md shadow-md hover:bg-gray-800 transition"
            >
              {loading ? "Sending..." : "Send Message"}
            </button>
          </form>

          {/* Messages */}
          {error && <p className="mt-4 text-red-600 text-center">{error}</p>}
          {success && (
            <p className="mt-4 text-green-600 text-center">
              ✅ Thanks for reaching out! We’ll get back to you soon.
            </p>
          )}

          {/* Social Links */}
          <div className="mt-10 flex justify-center gap-8">
            <a
              href="https://instagram.com/thegivegarden"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-gray-600 hover:text-black text-lg"
            >
              <FaInstagram className="text-2xl" />
              Instagram
            </a>
            <a
              href="mailto:hello@thegivegarden.com"
              className="flex items-center gap-2 text-gray-600 hover:text-black text-lg"
            >
              <FaEnvelope className="text-2xl" />
              Email
            </a>
          </div>

          <p className="mt-10 text-sm text-gray-500 text-center">
            Last updated: August 2025
          </p>
        </div>
      </section>
    </main>
  );
}
