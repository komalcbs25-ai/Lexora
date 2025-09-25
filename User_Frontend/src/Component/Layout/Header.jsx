import  { useState , useEffect } from "react";
import { Link } from "react-router-dom";
import {
  AiOutlineMenu,
  AiOutlineUser,
  AiOutlineSetting,
  AiOutlineHeart,
  AiOutlineShoppingCart,
  AiOutlineSearch,
  AiFillHome,
} from "react-icons/ai";
import MenuModal from "./MenuModal"; // ✅ import modal


const navItems = [
  { name: "HOME", path: "/home", icon: <AiFillHome /> },
  { name: "SHOP", path: "/shop" },
  { name: "PRODUCT", path: "/product" },
  { name: "FEATURE", path: "/feature" },
  { name: "PAGES", path: "/pages" },
  { name: "BLOG", path: "/blog" },
  { name: "MEGA MENU", path: "/mega-menu" },
];

const Header = () => {
  const [menuOpen, setMenuOpen] = useState(false); // ✅ state to control modal
const [showSearch, setShowSearch] = useState(false);


// useEffect(() => {
//     const handleClickOutside = (event) => {
//       // If clicking the search button, toggle search
//       if (event.target.closest('[data-search-button]')) {
//         setShowSearch(prev => !prev);
//         return;
//       }

//       // If clicking inside the search container, do nothing
//       if (searchContainerRef.current?.contains(event.target)) {
//         return;
//       }

//       // If clicking outside both search button and container, close search
//       setShowSearch(false);
//     };

//     document.addEventListener('mousedown', handleClickOutside);
//     return () => document.removeEventListener('mousedown', handleClickOutside);
//   }, []);

  const rightIcons = [
    {
      icon: <AiOutlineMenu />,
      action: () => setMenuOpen(true), // ✅ open modal
    },
    { icon: <AiOutlineUser />, path: "/profile" },
    { icon: <AiOutlineSetting />, path: "/addproduct" },
    { icon: <AiOutlineHeart />, path: "/wishlist" },
    { icon: <AiOutlineShoppingCart />, path: "/cart", badge: 3 },
  ];

  return (
    <header className="w-full border-b border-gray-200">
      {/* Top Section */}
      <div className="flex items-center justify-between px-8 py-4">
        {/* Logo */}
        <div className="flex items-center">
          <Link to="/">
            <img
              src="https://dummyimage.com/80x40/ffffff/000000.png&text=bigboost"
              alt="logo"
              className="h-10"
            />
          </Link>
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
        <div className="flex items-center gap-6 text-2xl">
          {rightIcons.map((item, index) =>
            item.action ? (
              <button
                key={index}
                onClick={item.action}
                className="relative text-cyan-500 cursor-pointer"
              >
                {item.icon}
              </button>
            ) : (
              <Link
                key={index}
                to={item.path}
                className="relative text-cyan-500 cursor-pointer"
              >
                {item.icon}
                {item.badge && (
                  <span className="absolute -top-2 -right-2 bg-orange-500 text-white text-xs rounded-full px-1">
                    {item.badge}
                  </span>
                )}
              </Link>
            )
          )}
        </div>
      </div>

      {/* Bottom Nav Links */}
      {/* <div className="flex justify-center gap-8 py-3 bg-white text-gray-700 font-semibold">
        {navItems.map((item) => (
          <Link
            key={item.name}
            to={item.path}
            className={`flex items-center gap-1 cursor-pointer hover:text-orange-500 ${
              item.icon ? "text-orange-500" : ""
            }`}
          >
            {item.icon} {item.name}
          </Link>
        ))}
      </div> */}

      {/* ✅ Modal Offcanvas */}
      <MenuModal isOpen={menuOpen} onClose={() => setMenuOpen(false)} />
    </header>
  );
};

export default Header;
