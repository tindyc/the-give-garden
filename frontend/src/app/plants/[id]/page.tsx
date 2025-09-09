"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";
import { motion } from "framer-motion";

interface Plant {
  id: number;
  name: string;
  description: string;
  image_url: string;
  watering: string | null;
  light: string | null;
  humidity: string | null;
}

export default function PlantDetailPage() {
  const params = useParams();
  const router = useRouter();
  const plantId = Array.isArray(params?.id) ? params.id[0] : params?.id;
  const [plant, setPlant] = useState<Plant | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (plantId) {
      fetch(`${process.env.NEXT_PUBLIC_API_URL}/plants/${plantId}`)
        .then((res) => res.json())
        .then((data) => setPlant(data))
        .catch((err) => console.error("❌ Failed to fetch plant:", err))
        .finally(() => setLoading(false));
    }
  }, [plantId]);

  if (loading) {
    return <p className="text-center text-gray-600 mt-10">Loading...</p>;
  }

  if (!plant) {
    return (
      <p className="text-center text-red-600 mt-10">
        ❌ Plant not found in database
      </p>
    );
  }

  const handleDonate = () => {
    router.push(`/checkout/${plant.id}`);
  };

  return (
    <main className="w-full overflow-x-hidden relative bg-[#f8f5f0]">
      <Navbar />
      <Sidebar />

      {/* Section 1: Plant details */}
      <section className="min-h-screen text-black px-6 md:px-12 pt-32 pb-28 md:ml-14">
        <div className="max-w-6xl mx-auto bg-white rounded-2xl shadow-lg p-8 md:p-12">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-stretch">
            {/* Left: Image + Info */}
            <div className="flex flex-col text-center h-full">
              <div className="w-full max-w-sm h-[250px] flex items-center justify-center mx-auto mb-6 overflow-hidden rounded-xl">
                <img
                  className="w-full h-full object-cover rounded-xl"
                  src={plant.image_url}
                  alt={plant.name}
                />
              </div>
              <h1 className="text-3xl md:text-4xl font-bold text-black mb-4">
                {plant.name}
              </h1>

              {/* Mobile: full description */}
              <p className="text-gray-700 text-lg leading-relaxed md:hidden">
                {plant.description}
              </p>

              {/* Desktop: scrollable description */}
              <div className="hidden md:block text-gray-700 text-lg leading-relaxed max-h-40 overflow-y-auto px-2">
                {plant.description}
              </div>
            </div>

            {/* Right: Donation info + button */}
            <div className="flex flex-col h-full justify-start md:justify-center">

              <div>
                <h2 className="text-xl font-bold text-black mb-4">✨ How this works</h2>
                <div className="text-gray-700 text-base leading-relaxed space-y-3 mb-6">
                  <br />
                  <p>
                    💚 Your donation goes <strong>directly to charity</strong>.
                    As a thank-you, we’ll send this lovely plant to your home —
                    or gift it to someone you love.
                  </p>
                  <p>
                    🌍 It’s our way of spreading kindness, supporting the
                    community, and helping you bring more green into the world.
                  </p>
                  <p>
                    📦 Minimum donation is just <strong>£5</strong> to cover postage.
                    We cover the rest to spread love and greenery 🌱
                  </p>
                  <br />
                </div>

                {/* Donate Block (compact) */}
                <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-center shadow-md">
                  <button
                    onClick={handleDonate}
                    className="w-full bg-green-600 text-white font-semibold px-6 py-3 rounded-lg shadow-lg hover:bg-green-700 transition text-lg"
                  >
                    💚 Donate Now – Take this plant home
                  </button>
                  <p className="mt-2 text-sm text-gray-700">
                    100% of your donation supports our partner charities.  
                    Every plant you receive is a gift of kindness 🌿
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Care Tips */}
      {(plant.watering || plant.light || plant.humidity) && (
        <section className="min-h-screen flex flex-col items-center justify-start bg-gradient-to-b from-[#1a1a1a] to-black text-white px-6 md:px-12 py-28 md:ml-14">
          <div className="w-full max-w-6xl relative h-full">
            {/* Title + Watering Can */}
            <div className="flex items-center gap-4 mb-16 relative z-10 justify-center">
              <div className="relative flex items-start">
                <motion.img
                  src="/img/watering_can.svg"
                  alt="Watering Can"
                  className="w-14 md:w-20"
                  animate={{ rotate: [20, 30, 20] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                />
                <motion.div
                  className="relative ml-1 mt-2"
                  animate={{ rotate: [5, 10, 5] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                >
                  {Array.from({ length: 5 }).map((_, i) => {
                    const randomX = Math.random() * 8 + 4;
                    const delay = i * 0.25;
                    return (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 0, x: 0, scale: 1 }}
                        animate={{
                          opacity: [0, 1, 0],
                          y: [0, 25, 50, 45],
                          x: [0, randomX * 0.6, randomX],
                          scale: [1, 1, 1.1, 0.9],
                        }}
                        transition={{
                          duration: 1.8,
                          repeat: Infinity,
                          delay,
                          ease: "easeInOut",
                        }}
                        className="absolute text-blue-400 text-base"
                      >
                        💧
                      </motion.div>
                    );
                  })}
                </motion.div>
              </div>
              <h2 className="text-3xl md:text-4xl font-bold">Care Tips</h2>
            </div>

            {/* Responsive Grid of Cards (equal height per row) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 relative z-10 items-stretch">
              {[
                { icon: "💧", title: "Watering", text: plant.watering },
                { icon: "☀️", title: "Light", text: plant.light },
                { icon: "💨", title: "Humidity", text: plant.humidity },
                {
                  icon: "🌱",
                  title: "Soil",
                  text: "Use well-draining soil to prevent root rot and keep the plant healthy.",
                },
                {
                  icon: "✂️",
                  title: "Pruning",
                  text: "Trim dead leaves regularly to encourage fresh growth and shape the plant.",
                },
                {
                  icon: "🍃",
                  title: "Fertilizer",
                  text: "Feed monthly during growing season with a balanced houseplant fertilizer.",
                },
              ].map((tip, idx) => (
                <div
                  key={idx}
                  className="bg-white text-black rounded-2xl shadow-lg p-6 flex flex-col justify-between items-center h-full"
                >
                  <div className="flex flex-col items-center mb-3">
                    <span className="text-6xl md:text-7xl mb-2">{tip.icon}</span>
                    <h3 className="text-lg md:text-xl font-bold">{tip.title}</h3>
                  </div>
                  <p className="text-gray-700 text-base leading-relaxed text-center">
                    {tip.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
