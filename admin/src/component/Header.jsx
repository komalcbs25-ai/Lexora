import React from "react";
import {
  AiOutlineMenu,
  AiOutlineUser,
  AiOutlineSetting,
  AiOutlineHeart,
  AiOutlineShoppingCart,
  AiOutlineSearch,
  AiFillHome,
} from "react-icons/ai";

const Header = () => {
  return (
    <header className="w-full border-b border-gray-200">
      {/* Top Section */}
      <div className="flex items-center justify-between px-8 py-3">
        {/* Logo */}
        <div className="flex items-center">
          <img
            src="https://dummyimage.com/80x40/ffffff/000000.png&text=bigboost"
            alt="logo"
            className="h-10"
          />
        </div>

        {/* Search Bar */}
        <div className="flex items-center w-[500px] max-w-full border border-gray-200 rounded-full px-3 py-2">
          <input
            type="text"
            placeholder="Search a product"
            className="flex-1 outline-none text-sm px-2"
          />
          <button className="bg-orange-500 text-white p-2 rounded-full">
            <AiOutlineSearch size={18} />
          </button>
        </div>

        {/* Right Side Icons */}
        <div className="flex items-center gap-6 text-xl">
          <AiOutlineMenu className="text-cyan-500 cursor-pointer" />
          <AiOutlineUser className="cursor-pointer" />
          <AiOutlineSetting className="cursor-pointer" />
          <AiOutlineHeart className="cursor-pointer" />

          <div className="relative cursor-pointer">
            <AiOutlineShoppingCart className="text-cyan-500" />
            <span className="absolute -top-2 -right-2 bg-orange-500 text-white text-xs rounded-full px-1">
              3
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Nav Links */}
      <div className="flex justify-center gap-8 py-3 bg-white text-gray-700 font-semibold">
        <div className="flex items-center gap-1 cursor-pointer text-orange-500">
          <AiFillHome /> <span>HOME</span>
        </div>
        <span className="cursor-pointer hover:text-orange-500">SHOP</span>
        <span className="cursor-pointer hover:text-orange-500">PRODUCT</span>
        <span className="cursor-pointer hover:text-orange-500">FEATURE</span>
        <span className="cursor-pointer hover:text-orange-500">PAGES</span>
        <span className="cursor-pointer hover:text-orange-500">BLOG</span>
        <span className="cursor-pointer hover:text-orange-500">MEGA MENU</span>
      </div>
    </header>
  );
};

export default Header;
