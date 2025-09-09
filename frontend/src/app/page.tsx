"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";

interface Plant {
  id: number;
  name: string;
}

function PlantCard({
  plant,
  getPotImage,
}: {
  plant: Plant;
  getPotImage: (name: string) => string;
}) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <Link key={plant.id} href={`/plants/${plant.id}`}>
      <div
        className="relative shrink-0 cursor-pointer w-28 md:w-56 snap-center z-10"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Plant Image */}
        <img
          src={getPotImage(plant.name)}
          alt={plant.name}
          className={`w-28 h-40 md:w-56 md:h-80 object-contain transition-transform ${
            isHovered ? "-translate-y-2" : ""
          }`}
        />

        {/* Plant Name */}
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-32 md:w-64 text-center">
          <span className="whitespace-nowrap text-sm md:text-lg font-semibold text-black drop-shadow-md">
            {plant.name}
          </span>
        </div>

        {/* Droplet Animations */}
        {isHovered && (
          <div className="absolute -top-6 left-1/2 -translate-x-1/2 flex gap-2 md:gap-4 z-[9999]">
            <motion.div
              initial={{ opacity: 0, y: 0 }}
              animate={{ opacity: 1, y: 40 }}
              transition={{
                duration: 0.8,
                repeat: Infinity,
                repeatDelay: 0.4,
              }}
              className="text-blue-400 text-lg md:text-2xl"
            >
              💧
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 0 }}
              animate={{ opacity: 1, y: 45 }}
              transition={{
                duration: 1,
                repeat: Infinity,
                repeatDelay: 0.6,
              }}
              className="text-blue-400 text-xl md:text-3xl"
            >
              💧
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 0 }}
              animate={{ opacity: 1, y: 50 }}
              transition={{
                duration: 1.2,
                repeat: Infinity,
                repeatDelay: 0.8,
              }}
              className="text-blue-400 text-lg md:text-2xl"
            >
              💧
            </motion.div>
          </div>
        )}
      </div>
    </Link>
  );
}

export default function Home() {
  const [plants, setPlants] = useState<Plant[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/plants`)
      .then((res) => res.json())
      .then((data) => setPlants(data))
      .catch((err) => console.error("❌ Failed to load plants:", err))
      .finally(() => setLoading(false));
  }, []);

  const getPotImage = (name: string) =>
    `/img/${name.toLowerCase().replace(/\s+/g, "_")}.svg`;

  return (
    <main className="relative min-h-screen w-full overflow-x-hidden">
      <Navbar />
      <Sidebar />

      {/* 🌱 Hero Section */}
      <section
        id="plants"
        className="relative h-screen w-full flex flex-col"
        style={{
          background:
            "linear-gradient(to bottom, #87CEEB 0%, #f8f5f0 100%)", // sky -> white only
        }}
      >
        {/* Top Zone: Title + Subtitle */}
        <div className="flex-1 flex flex-col justify-center items-center text-center px-4 max-w-lg mx-auto relative z-20">
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-black leading-snug">
            {/* Mobile: stacked title */}
            <span className="block md:hidden">
              🌱 The <br /> Give <br /> Garden
            </span>

            {/* Tablet/Desktop: always one line */}
            <span className="hidden md:inline whitespace-nowrap">
              🌱 The Give Garden
            </span>
          </h1>

          <p className="mt-6 text-lg sm:text-xl md:text-2xl font-medium text-black">
            Pick your plant now — all proceeds go to charity 💚
          </p>
        </div>

        {/* Bottom Zone: Ground with Plants */}
        <div className="relative w-full h-40 md:h-32 bg-[#f5e6cc] flex items-end z-10">
          <div className="w-full overflow-x-auto overflow-visible scrollbar-hide snap-x snap-mandatory pb-6">
            <div className="flex gap-6 md:gap-10 px-6 md:px-10 items-end justify-center -translate-y-6 md:-translate-y-4">
              {loading ? (
                <p className="text-black">Loading plants...</p>
              ) : plants.length === 0 ? (
                <p className="text-black">No plants available yet.</p>
              ) : (
                plants.map((plant) => (
                  <PlantCard
                    key={plant.id}
                    plant={plant}
                    getPotImage={getPotImage}
                  />
                ))
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 🌍 About Section */}
      <section
        id="about_us"
        className="min-h-screen flex flex-col justify-center items-center bg-black text-center px-6 md:ml-14"
      >
        <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">
          About Us
        </h2>
        <p className="max-w-3xl text-lg md:text-xl text-gray-300 leading-relaxed">
          We’re building <strong>The Give Garden</strong> 🌱 — a place where
          your donations bring joy, greenery, and love. Every plant you pick
          helps support our charity partners, while giving you or a loved one a
          little piece of nature at home. Together, we’re growing kindness and a
          greener tomorrow.
        </p>
      </section>

      {/* 💚 Donate Section */}
      <section
        id="donate"
        className="min-h-screen flex flex-col justify-center items-center bg-[#f5e6cc] text-center px-6 md:ml-14"
      >
        <h2 className="text-3xl md:text-5xl font-bold text-black mb-6">
          Donate Now
        </h2>
        <p className="max-w-2xl text-lg md:text-xl text-gray-800 mb-6 leading-relaxed">
          Your donation goes directly to our partner charities. As a thank you,
          you’ll receive a beautiful plant delivered to your home or gifted to a
          loved one 💚. The minimum donation is just £5 to cover postage — the
          rest is covered by us to spread kindness and greenery 🌍.
        </p>
        <Link
          href="#plants"
          className="bg-black text-white font-semibold px-8 py-4 rounded-md shadow-lg hover:bg-gray-800 transition text-lg"
        >
          💚 Choose Your Plant
        </Link>
      </section>
    </main>
  );
}
