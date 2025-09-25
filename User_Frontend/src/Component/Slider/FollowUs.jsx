import React from "react";
import { FaInstagram } from "react-icons/fa";

// Example images (replace with your own)
import Image1 from "../../assets/model1.jpg";
import Image2 from "../../assets/model3.jpg";
import Image3 from "../../assets/model1.jpg";
import Image4 from "../../assets/model4.jpg";
import Image5 from "../../assets/model3.jpg";
import Image6 from "../../assets/model1.jpg";
import Image7 from "../../assets/model4.jpg";

const images = [Image1, Image2, Image3, Image4, Image5, Image6, Image7];

export default function FollowUsSection() {
  return (
    <div className="py-6 bg-white">
      <h2 className="text-center font-semibold text-lg mb-6">
        Follow Us <span className="text-yellow-500">#Big Market</span>
      </h2>

      <div className="grid grid-cols-3 sm:grid-cols-7  px-30">
        {images.map((img, idx) => (
          <div
            key={idx}
            className="relative w-full h-30 overflow-hidden  cursor-pointer group"
          >
            <img
              src={img}
              alt={`Image ${idx + 1}`}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
            />
            {/* Instagram icon overlay */}
            <div className="absolute inset-0 flex items-center justify-center bg-blue-500 bg-opacity-25 opacity-0 group-hover:opacity-25 transition-opacity duration-300">
              <FaInstagram className="text-white text-3xl shadow-lg" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
