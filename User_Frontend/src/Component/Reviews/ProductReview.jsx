import { useState } from "react";
import { FaStar } from "react-icons/fa";
import Necklace from "../../assets/necklace.jpg";
import Iphone from "../../assets/iphone.jpg";
import AirMax from "../../assets/Airmax.jpg";

const reviews = [
  {
    id: 1,
    name: "Sophia Patel",
    avatar: "https://randomuser.me/api/portraits/women/65.jpg",
    rating: 5,
    review:
      "This diamond necklace is stunning. Wore it to a party and got so many compliments!",
    
    product: {
      name: "Diamond Necklace",
      price: 2500,
      image:Necklace,
    },
  },
  {
    id: 2,
    name: "Rahul Sharma",
    avatar: "https://randomuser.me/api/portraits/men/22.jpg",
    rating: 4,
    review:
      "The iPhone 15 Pro is amazing. Camera quality is top-notch but the battery could be better.",
    product: {
      name: "iPhone 15 Pro",
      price: 999,
      image:Iphone,
    },
  },
  {
    id: 3,
    name: "Emily Johnson",
    avatar: "https://randomuser.me/api/portraits/women/30.jpg",
    rating: 5,
    review:
      "Absolutely love these Nike Air Max shoes! Super comfy, stylish, and perfect for daily wear.",
    product: {
      name: "Nike Air Max",
      price: 120,
      image:AirMax,
    },
  },
];

// Best Review = highest rating (and first found)
const bestReview = reviews.reduce((best, current) =>
  current.rating > best.rating ? current : best
);

export default function ProductReviews() {
  const [showBest, setShowBest] = useState(true);

  return (
    <div className="container mx-auto px-4 py-12">
      {/* Section Title */}
      <div className="text-center mb-10">
        <h2 className="text-3xl font-bold text-blue-600">
          Customer Reviews
        </h2>
        <p className="text-gray-500">What our happy customers are saying</p>
      </div>

      {/* Toggle Best Review */}
      <div className="flex justify-center mb-6">
        <button
          onClick={() => setShowBest(!showBest)}
          className="bg-blue-500 hover:bg-blue-600 text-white px-5 py-2 rounded-lg shadow-md transition"
        >
          {showBest ? "Hide Best Review" : "Show Best Review"}
        </button>
      </div>

      {/* Best Review Highlight */}
      {showBest && (
        <div className="mb-12 bg-gradient-to-r from-blue-100 to-blue-50 border border-blue-200 rounded-2xl shadow-lg p-6 flex flex-col md:flex-row items-center gap-6">
          {/* Product */}
          <div className="flex-shrink-0 w-40 h-40 overflow-hidden rounded-xl shadow-md">
            <img
              src={bestReview.product.image}
              alt={bestReview.product.name}
              className="w-full h-full object-cover"
            />
          </div>
          {/* Review Content */}
          <div>
            <h3 className="text-xl font-bold text-blue-600 mb-2">
              ⭐ Best Review: {bestReview.product.name}
            </h3>
            <div className="flex items-center gap-2 mb-3">
              <img
                src={bestReview.avatar}
                alt={bestReview.name}
                className="w-10 h-10 rounded-full border"
              />
              <span className="font-semibold">{bestReview.name}</span>
            </div>
            <div className="flex text-yellow-400 mb-3">
              {Array(bestReview.rating)
                .fill(0)
                .map((_, i) => (
                  <FaStar key={i} />
                ))}
            </div>
            <p className="text-gray-700 italic">"{bestReview.review}"</p>
            <p className="mt-3 font-bold text-gray-800">
              Price: ${bestReview.product.price}
            </p>
          </div>
        </div>
      )}

      {/* All Reviews */}
      <div className="grid md:grid-cols-3 gap-6">
        {reviews.map((review) => (
          <div
            key={review.id}
            className="bg-white rounded-xl shadow-md p-5 hover:shadow-lg transition"
          >
            <div className="flex items-center gap-3 mb-3">
              <img
                src={review.avatar}
                alt={review.name}
                className="w-12 h-12 rounded-full border"
              />
              <div>
                <h4 className="font-semibold">{review.name}</h4>
                <div className="flex text-yellow-400">
                  {Array(review.rating)
                    .fill(0)
                    .map((_, i) => (
                      <FaStar key={i} />
                    ))}
                </div>
              </div>
            </div>
            <p className="text-gray-600 mb-4">"{review.review}"</p>
            <div className="flex items-center gap-3">
              <img
                src={review.product.image}
                alt={review.product.name}
                className="w-16 h-16 rounded-lg object-cover"
              />
              <div>
                <p className="font-medium">{review.product.name}</p>
                <p className="text-sm text-gray-500">${review.product.price}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
