import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";

export default function PropertyDetail({ user }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProperty = async () => {
      try {
        const res = await axios.get(`http://localhost:3000/home/property/${id}`);
        if (res.data.Status && res.data.Result.length > 0) {
          setProperty(res.data.Result[0]);
        } else {
          setError("Property not found.");
        }
      } catch (err) {
        console.error("Error fetching property:", err);
        setError("Failed to fetch property.");
      } finally {
        setLoading(false);
      }
    };
    fetchProperty();
  }, [id]);

  if (loading) return <p className="text-center py-10">Loading property...</p>;
  if (error) return <p className="text-center py-10 text-red-500">{error}</p>;

  return (
    <div className="container mx-auto px-6 py-10">
      <button onClick={() => navigate(-1)} className="mb-6 px-4 py-2 bg-gray-200 rounded-lg">
        ← Back
      </button>

      <h1 className="text-3xl font-bold mb-4">{property.title}</h1>
      <p className="text-gray-500 mb-4">{property.city}</p>
      <div className="grid md:grid-cols-2 gap-6 mb-6">
        {property.images?.map((img, idx) => (
          <img
            key={idx}
            src={img}
            alt={`Property ${idx}`}
            className="w-full h-64 object-cover rounded-lg"
          />
        ))}
      </div>
      <p className="text-gray-700 mb-4">{property.description}</p>

      <div className="flex gap-4">
        <button className="bg-teal-600 text-white px-4 py-2 rounded-lg hover:bg-teal-700">
          Book Now
        </button>
        <button className="bg-pink-500 text-white px-4 py-2 rounded-lg hover:bg-pink-600">
          Add to Favorites
        </button>
      </div>
    </div>
  );
}
