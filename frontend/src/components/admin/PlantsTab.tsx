"use client";

import { useEffect, useState } from "react";
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs";

interface Plant {
  id: number;
  name: string;
  description: string;
  image_url: string;
  watering: string | null;
  light: string | null;
  humidity: string | null;
}

export default function PlantsTab() {
  const [plants, setPlants] = useState<Plant[]>([]);
  const [form, setForm] = useState<Partial<Plant>>({});
  const [editingId, setEditingId] = useState<number | null>(null);
  const [message, setMessage] = useState("");

  const supabase = createClientComponentClient();

  // --- Fetch plants (public) ---
  const fetchPlants = () => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/plants`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setPlants(data);
        else setPlants([]);
      })
      .catch(() => setMessage("❌ Failed to load plants"));
  };

  useEffect(() => {
    fetchPlants();
  }, []);

  // --- Handle form submit (create/update) ---
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const method = editingId ? "PUT" : "POST";
    const url = editingId
      ? `${process.env.NEXT_PUBLIC_API_URL}/plants/${editingId}`
      : `${process.env.NEXT_PUBLIC_API_URL}/plants`;

    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      setMessage("❌ Not authenticated");
      return;
    }

    const response = await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.access_token}`,
      },
      body: JSON.stringify(form),
    });

    if (response.ok) {
      setMessage(editingId ? "✅ Plant updated!" : "✅ Plant added!");
      setForm({});
      setEditingId(null);
      fetchPlants();
    } else {
      const error = await response.json();
      setMessage(`❌ Error: ${error.detail || "Failed to save plant"}`);
    }
  };

  // --- Handle delete ---
  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this plant?")) return;

    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      setMessage("❌ Not authenticated");
      return;
    }

    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/plants/${id}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      }
    );

    if (response.ok) {
      setMessage("🗑️ Plant deleted");
      setPlants(plants.filter((p) => p.id !== id));
    } else {
      setMessage("❌ Failed to delete plant");
    }
  };

  return (
    <div>
      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-3 mb-8 bg-green-50 p-4 rounded-lg"
      >
        <input
          type="text"
          placeholder="Plant Name"
          value={form.name || ""}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="border rounded px-3 py-2"
          required
        />
        <textarea
          placeholder="Description"
          value={form.description || ""}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="border rounded px-3 py-2"
          required
        />
        <input
          type="text"
          placeholder="Image URL"
          value={form.image_url || ""}
          onChange={(e) => setForm({ ...form, image_url: e.target.value })}
          className="border rounded px-3 py-2"
          required
        />

        {/* Care tips */}
        <input
          type="text"
          placeholder="Watering instructions"
          value={form.watering || ""}
          onChange={(e) => setForm({ ...form, watering: e.target.value })}
          className="border rounded px-3 py-2"
        />
        <input
          type="text"
          placeholder="Light requirements"
          value={form.light || ""}
          onChange={(e) => setForm({ ...form, light: e.target.value })}
          className="border rounded px-3 py-2"
        />
        <input
          type="text"
          placeholder="Humidity needs"
          value={form.humidity || ""}
          onChange={(e) => setForm({ ...form, humidity: e.target.value })}
          className="border rounded px-3 py-2"
        />

        <div className="flex gap-3">
          <button
            type="submit"
            className="flex-1 bg-green-600 text-white rounded-lg py-2 hover:bg-green-700 transition"
          >
            {editingId ? "Update Plant" : "Add Plant"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setForm({});
                setEditingId(null);
              }}
              className="flex-1 bg-gray-400 text-white rounded-lg py-2 hover:bg-gray-500 transition"
            >
              Cancel Edit
            </button>
          )}
        </div>
      </form>

      {/* Plant List */}
      <h2 className="text-xl font-semibold text-green-600 mb-4">📋 Current Plants</h2>
      {plants.length === 0 ? (
        <p className="text-gray-600">No plants found. Add one above.</p>
      ) : (
        <ul className="space-y-4">
          {plants.map((plant) => (
            <li
              key={plant.id}
              className="p-4 border rounded-lg flex flex-col md:flex-row md:items-center md:justify-between gap-2"
            >
              <div className="flex items-center gap-4">
                <img
                  src={plant.image_url}
                  alt={plant.name}
                  className="w-20 h-20 object-cover rounded-lg border"
                />
                <div>
                  <h3 className="font-bold text-green-700">{plant.name}</h3>
                  <p className="text-gray-600 text-sm">{plant.description}</p>
                  <p className="text-sm text-green-600">💧 {plant.watering || "—"}</p>
                  <p className="text-sm text-green-600">☀️ {plant.light || "—"}</p>
                  <p className="text-sm text-green-600">💨 {plant.humidity || "—"}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setForm(plant);
                    setEditingId(plant.id);
                  }}
                  className="px-3 py-1 rounded bg-yellow-500 text-white hover:bg-yellow-600"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(plant.id)}
                  className="px-3 py-1 rounded bg-red-600 text-white hover:bg-red-700"
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {message && (
        <p className="mt-6 text-center font-medium text-green-700">{message}</p>
      )}
    </div>
  );
}
