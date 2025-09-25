import React, { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { FaChevronDown } from "react-icons/fa";

const CategoryNav = () => {
  const [hoveredMenu, setHoveredMenu] = useState(null);
  const menuRefs = useRef({});

  // Shop subcategories
  const shopSubcategories = [
    { name: "T-Shirts", slug: "tshirts" },
    { name: "Shirts", slug: "shirts" },
    { name: "Shoes", slug: "shoes" },
    { name: "Silver Jewellery", slug: "silver-jewellery" },
    { name: "Fashion Jewellery", slug: "fashion-jewellery" },
  ];

  // Pages subcategories
  const pagesSubcategories = [
    { name: "About Us", slug: "about" },
    { name: "Contact Us", slug: "contact" },
    { name: "FAQ", slug: "faq" },
    { name: "Privacy Policy", slug: "privacy-policy" },
  ];

  // Mega menu categories
  const megaMenuCategories = {
    Electronics: [
      { name: "Mobiles", slug: "mobiles" },
      { name: "Laptops", slug: "laptops" },
      { name: "Cameras", slug: "cameras" },
      { name: "Headphones", slug: "headphones" },
    ],
    "Fashion & Beauty": [
      { name: "Clothing", slug: "clothing" },
      { name: "Makeup", slug: "makeup" },
      { name: "Skincare", slug: "skincare" },
      { name: "Footwear", slug: "footwear" },
    ],
    "Home Appliances": [
      { name: "Refrigerators", slug: "refrigerators" },
      { name: "Washing Machines", slug: "washing-machines" },
      { name: "Microwaves", slug: "microwaves" },
      { name: "Air Conditioners", slug: "air-conditioners" },
    ],
  };

  // Adjust dropdown if off-screen
  useEffect(() => {
    if (hoveredMenu) {
      const menuElement = menuRefs.current[hoveredMenu];
      if (menuElement) {
        const rect = menuElement.getBoundingClientRect();
        const viewportWidth = window.innerWidth;

        if (rect.right > viewportWidth) {
          menuElement.style.left = "auto";
          menuElement.style.right = "0";
        } else {
          menuElement.style.left = "0";
          menuElement.style.right = "auto";
        }
      }
    }
  }, [hoveredMenu]);

  return (
    <div className="bg-white shadow-md  top-0 ">
      <div className="container mx-auto px-4">
        {/* Desktop Navigation */}
        <ul className="hidden md:flex justify-center items-center space-x-6 text-gray-700">
          {/* Home */}
          <li>
            <Link
              to="/"
              className="px-3 py-4 hover:text-pink-600 font-medium text-sm"
            >
              Home
            </Link>
          </li>

          {/* Shop with mega menu */}
          <li
            className="relative group"
            onMouseEnter={() => setHoveredMenu("shop")}
            onMouseLeave={() => setHoveredMenu(null)}
          >
            <button className="flex items-center px-3 py-4 hover:text-pink-600 font-medium text-sm">
              Shop <FaChevronDown className="ml-1 text-xs" />
            </button>

            {hoveredMenu === "shop" && (
              <div
                ref={(el) => (menuRefs.current["shop"] = el)}
                className="absolute left-0 mt-0 bg-white shadow-lg rounded-b-md py-4 z-50 animate-fadeIn w-[600px] border-t-2 border-pink-500"
              >
                <div className="grid grid-cols-2 gap-6 px-6">
                  {shopSubcategories.map((sub, i) => (
                    <Link
                      key={i}
                      to={`/product-category/${sub.slug}`}
                      className="text-gray-600 hover:text-pink-600 transition-colors text-sm"
                    >
                      {sub.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </li>

          {/* Product Features */}
          <li>
            <Link
              to="/productlist"
              className="px-3 py-4 hover:text-pink-600 font-medium text-sm"
            >
              Product
            </Link>
          </li>

          {/* Pages with dropdown */}
          <li
            className="relative group"
            onMouseEnter={() => setHoveredMenu("pages")}
            onMouseLeave={() => setHoveredMenu(null)}
          >
            <button className="flex items-center px-3 py-4 hover:text-pink-600 font-medium text-sm">
              Pages <FaChevronDown className="ml-1 text-xs" />
            </button>

            {hoveredMenu === "pages" && (
              <div
                ref={(el) => (menuRefs.current["pages"] = el)}
                className="absolute left-0 mt-0 bg-white shadow-lg rounded-b-md py-4 z-50 animate-fadeIn w-[400px] border-t-2 border-pink-500"
              >
                <div className="grid grid-cols-1 gap-3 px-6">
                  {pagesSubcategories.map((sub, i) => (
                    <Link
                      key={i}
                      to={`/${sub.slug}`}
                      className="text-gray-600 hover:text-pink-600 transition-colors text-sm"
                    >
                      {sub.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </li>

          {/* Blog */}
          <li>
            <Link
              to="/blog"
              className="px-3 py-4 hover:text-pink-600 font-medium text-sm"
            >
              Blog
            </Link>
          </li>

          {/* Mega Menu */}
          <li
            className="relative group"
            onMouseEnter={() => setHoveredMenu("mega")}
            onMouseLeave={() => setHoveredMenu(null)}
          >
            <button className="flex items-center px-3 py-4 hover:text-pink-600 font-medium text-sm">
              Mega Menu <FaChevronDown className="ml-1 text-xs" />
            </button>

            {hoveredMenu === "mega" && (
              <div
                ref={(el) => (menuRefs.current["mega"] = el)}
                className="absolute left-0 mt-0 bg-white shadow-lg rounded-b-md py-6 z-50 animate-fadeIn w-[800px] border-t-2 border-pink-500"
              >
                <div className="grid grid-cols-3 gap-8 px-8">
                  {Object.entries(megaMenuCategories).map(([category, items], idx) => (
                    <div key={idx}>
                      <h4 className="font-semibold text-gray-800 mb-3">{category}</h4>
                      <ul className="space-y-2">
                        {items.map((item, i) => (
                          <li key={i}>
                            <Link
                              to={`/product-category/${item.slug}`}
                              className="text-gray-600 hover:text-pink-600 text-sm transition-colors"
                            >
                              {item.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </li>
        </ul>

        {/* Mobile Navigation */}
        <div className="md:hidden overflow-x-auto">
          <ul className="flex whitespace-nowrap py-3 space-x-4">
            <li>
              <Link
                to="/"
                className="px-2 text-gray-700 hover:text-pink-600 font-medium text-sm"
              >
                Home
              </Link>
            </li>
            <li>
              <Link
                to="/shop"
                className="px-2 text-gray-700 hover:text-pink-600 font-medium text-sm"
              >
                Shop
              </Link>
            </li>
            <li>
              <Link
                to="/product-features"
                className="px-2 text-gray-700 hover:text-pink-600 font-medium text-sm"
              >
                Product Features
              </Link>
            </li>
            <li>
              <Link
                to="/pages"
                className="px-2 text-gray-700 hover:text-pink-600 font-medium text-sm"
              >
                Pages
              </Link>
            </li>
            <li>
              <Link
                to="/blog"
                className="px-2 text-gray-700 hover:text-pink-600 font-medium text-sm"
              >
                Blog
              </Link>
            </li>
            <li>
              <Link
                to="/mega"
                className="px-2 text-gray-700 hover:text-pink-600 font-medium text-sm"
              >
                Mega Menu
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default CategoryNav; 