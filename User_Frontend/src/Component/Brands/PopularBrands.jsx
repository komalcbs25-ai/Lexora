import React from "react";

// Example brand logos (replace with actual images)
import Brand1 from "../../assets/brand1.jpg";
import Brand2 from "../../assets/brand1.jpg";
import Brand3 from "../../assets/brand1.jpg";
import Brand4 from "../../assets/brand1.jpg";
import Brand5 from "../../assets/brand1.jpg";
import Brand6 from "../../assets/brand1.jpg";
import Brand7 from "../../assets/brand1.jpg";
import Brand8 from "../../assets/brand1.jpg";

const brands = [
  Brand1,
  Brand2,
  Brand3,
  Brand4,
  Brand5,
  Brand6,
  Brand7,
  Brand8,
];

export default function BrandsSection() {
  return (
    <div className="bg-white py-10">
      <h2 className="text-2xl font-bold mb-8 text-center text-blue-600 px-4">
        TRUSTED BRAND
      </h2>

      {/* Brand logos grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 px-4">
        {brands.map((brand, idx) => (
          <div
            key={idx}
            className="w-full h-24 flex items-center justify-center"
          >
            <img
              src={brand}
              alt={`Brand ${idx + 1}`}
              className="max-w-full max-h-full object-contain"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
