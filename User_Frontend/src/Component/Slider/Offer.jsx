import React from "react";
import { Truck, Wallet, Clock, Megaphone } from "lucide-react"; // icons

const Offer = () => {
  return (
    <div className="w-full bg-white">
      {/* Top Info Section */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 px-6 lg:px-20 py-10 text-center border-b">
        <div className="flex flex-col items-center gap-2">
          <Truck className="w-10 h-10 text-cyan-400" />
          <h3 className="font-bold text-gray-800">FREE SHIPPING</h3>
          <p className="text-gray-500 text-sm">Shipping On Order Over $99</p>
        </div>
        <div className="flex flex-col items-center gap-2">
          <Wallet className="w-10 h-10 text-cyan-400" />
          <h3 className="font-bold text-gray-800">24 X 7 SERVICE</h3>
          <p className="text-gray-500 text-sm">Service For New Customer</p>
        </div>
        <div className="flex flex-col items-center gap-2">
          <Clock className="w-10 h-10 text-cyan-400" />
          <h3 className="font-bold text-gray-800">FESTIVAL OFFER</h3>
          <p className="text-gray-500 text-sm">Flexible Service For User</p>
        </div>
        <div className="flex flex-col items-center gap-2">
          <Megaphone className="w-10 h-10 text-cyan-400" />
          <h3 className="font-bold text-gray-800">FESTIVAL OFFER</h3>
          <p className="text-gray-500 text-sm">100% Easy Replacement</p>
        </div>
      </div>

      {/* Sale Banner */}
      <div className="text-center py-14 px-6">
        <p className="uppercase text-yellow-500 tracking-widest mb-3 font-semibold">
          Grand Offer Of The Days
        </p>

        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold leading-snug">
          SALE{" "}
          <span className="text-yellow-500">HURRY UP!</span> BLACK FRIDAY OFFER{" "}
          <span className="text-yellow-500">BUY 2 GET 1 FREE</span>
        </h1>

        <p className="mt-4 text-gray-500 text-base">Win 100% Cashback</p>

        <button className="mt-6 px-8 py-3 rounded-full bg-cyan-400 text-white font-semibold text-sm tracking-wide shadow-lg hover:bg-cyan-500 transition">
          WIN 100% CASHBACK EVERY HOUR OFFER CODE{" "}
          <span className="text-gray-900 font-bold">SAVE 2 GET 1</span> THE
          GREAT DEAL
        </button>
      </div>
    </div>
  );
};

export default Offer;
