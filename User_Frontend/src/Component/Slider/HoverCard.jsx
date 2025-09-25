import React from "react";
import Kidsimg from "../../assets/kid.jpeg";
import CameraImg from "../../assets/camera.jpg";


const HoverCard = () => {
  const cards = [
    {
      id: 1,
      title: "Kids Fashion",
      desc: "Trendy and comfortable clothing for your little ones.",
      image:Kidsimg, // Replace with actual kids fashion image
    },
    {
      id: 2,
      title: "Cameras & Electronics",
      desc: "High-quality cameras and electronic gadgets for all your needs.",
      image:CameraImg, // Replace with actual camera image
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-23">
      {cards.map((card) => (
        <div
          key={card.id}
          className="flex flex-col md:flex-row overflow-hidden shadow-lg bg-white "
        >
          {/* Image with hover zoom */}
          <div className="w-full md:w-1/2 overflow-hidden">
            <img
              src={card.image}
              alt={card.title}
              className="w-full h-56 object-cover transition-transform duration-500 hover:scale-110"
            />
          </div>

          {/* Inline Text */}
          <div className="w-full md:w-1/2 p-6 flex flex-col justify-center">
            <h2 className="text-xl font-semibold text-gray-800">{card.title}</h2>
            <p className="text-gray-600 text-sm mt-2">{card.desc}</p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default HoverCard;
