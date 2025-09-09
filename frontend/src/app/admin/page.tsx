"use client";

import { useState } from "react";
import AdminNavbar from "@/components/admin/AdminNavbar";
import PlantsTab from "@/components/admin/PlantsTab";
import DonationsTab from "@/components/admin/DonationsTab";
import DonationsExport from "@/components/admin/DonationsExport";

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState<
    "plants" | "donations" | "export"
  >("plants");

  return (
    <main className="flex min-h-screen flex-col items-center bg-green-50 p-8">
      <div className="w-full max-w-6xl bg-white rounded-xl shadow-md p-6">
        <AdminNavbar />

        {/* Tabs */}
        <div className="flex gap-4 border-b mb-6">
          <button
            onClick={() => setActiveTab("plants")}
            className={`pb-2 font-semibold ${
              activeTab === "plants"
                ? "text-green-700 border-b-2 border-green-600"
                : "text-gray-500"
            }`}
          >
            🌿 Manage Plants
          </button>
          <button
            onClick={() => setActiveTab("donations")}
            className={`pb-2 font-semibold ${
              activeTab === "donations"
                ? "text-green-700 border-b-2 border-green-600"
                : "text-gray-500"
            }`}
          >
            🎁 Donations
          </button>
          <button
            onClick={() => setActiveTab("export")}
            className={`pb-2 font-semibold ${
              activeTab === "export"
                ? "text-green-700 border-b-2 border-green-600"
                : "text-gray-500"
            }`}
          >
            📤 Export
          </button>
        </div>

        {activeTab === "plants" && <PlantsTab />}
        {activeTab === "donations" && <DonationsTab />}
        {activeTab === "export" && <DonationsExport />}
      </div>
    </main>
  );
}
