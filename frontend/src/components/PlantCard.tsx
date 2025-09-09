import Link from "next/link";

interface PlantCardProps {
  id: number;
  name: string;
  description: string;
  imageUrl: string;
}

export default function PlantCard({ id, name, description, imageUrl }: PlantCardProps) {
  return (
    <div className="max-w-sm rounded-2xl overflow-hidden shadow-lg bg-white hover:shadow-xl transition">
      <img className="w-full h-48 object-cover" src={imageUrl} alt={name} />
      <div className="p-4">
        <h2 className="text-xl font-semibold text-green-700">{name}</h2>
        <p className="text-gray-600 mt-2">{description}</p>

        <Link href={`/plants/${id}`}>
          <button className="mt-4 w-full rounded-xl bg-green-600 px-4 py-2 text-white font-medium hover:bg-green-700">
            View Details 🌱
          </button>
        </Link>
      </div>
    </div>
  );
}
