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

        {/* Centered Droplet Animations */}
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
              className="text-blue-400 text-base md:text-2xl"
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
              className="text-blue-400 text-lg md:text-3xl"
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
              className="text-blue-400 text-base md:text-2xl"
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
    <main
      className="relative min-h-screen w-full overflow-x-hidden"
      style={{
        background:
          "linear-gradient(to bottom, #cfe9f6 0%, #f8f5f0 60%, #e6d3b3 100%)",
      }}
    >
      <Navbar />
      <Sidebar />

      <div className="flex flex-col justify-between h-screen md:ml-14">
        {/* Title */}
        <div className="flex-1 flex flex-col items-center justify-center text-center px-4">
          <h1 className="text-3xl md:text-5xl font-bold text-black">
            🌱 The Give Garden
          </h1>
          <p className="mt-4 text-base md:text-xl text-gray-700 max-w-2xl">
            Pick your plant now — all proceeds go to charity 💚
          </p>
        </div>

        {/* Garden ground */}
        <div className="relative w-full h-32 bg-[#e6d3b3] flex items-end bottom-16 md:bottom-0">
          <div className="w-full overflow-x-auto overflow-visible scrollbar-hide snap-x snap-mandatory pb-4">
            <div className="flex gap-4 md:gap-10 px-4 md:px-10 items-end justify-center -translate-y-2 md:-translate-y-4">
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
      </div>
    </main>
  );
}
