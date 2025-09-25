import React from "react";
import { NavLink } from "react-router-dom";
import {
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaEnvelope,
  FaFax,
  FaFacebookF,
  FaGooglePlusG,
  FaTwitter,
  FaInstagram,
  FaRss,
} from "react-icons/fa";

const Footer = () => {
  return (
    <footer className="bg-gray-100 text-gray-700 mt-10 border-t">
      {/* Top Footer */}
      <div className="container mx-auto px-6 py-10 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
        {/* My Account */}
        <div>
          <h3 className="font-bold mb-4 relative">
            MY ACCOUNT
            <span className="block w-10 h-1 bg-yellow-500 mt-1"></span>
          </h3>
          <ul className="space-y-2">
            <li><NavLink to="/about" className="hover:text-green-600">About Us</NavLink></li>
            <li><NavLink to="/contact" className="hover:text-green-600">Contact Us</NavLink></li>
            <li><NavLink to="/terms" className="hover:text-green-600">Terms & Conditions</NavLink></li>
            <li><NavLink to="/returns" className="hover:text-green-600">Return & Exchanges</NavLink></li>
            <li><NavLink to="/secure-shopping" className="hover:text-green-600">Secure Shopping</NavLink></li>
            <li><NavLink to="/shipping" className="hover:text-green-600">Shipping & Delivery</NavLink></li>
          </ul>
        </div>

        {/* Quick Link */}
        <div>
          <h3 className="font-bold mb-4 relative">
            QUICK LINK
            <span className="block w-10 h-1 bg-yellow-500 mt-1"></span>
          </h3>
          <ul className="space-y-2">
            <li><NavLink to="/store-location" className="hover:text-green-600">Store Location</NavLink></li>
            <li><NavLink to="/account" className="hover:text-green-600">My Account</NavLink></li>
            <li><NavLink to="/order-tracking" className="hover:text-green-600">Order Tracking</NavLink></li>
            <li><NavLink to="/size-guide" className="hover:text-green-600">Size Guide</NavLink></li>
            <li><NavLink to="/cart" className="hover:text-green-600">My Cart</NavLink></li>
            <li><NavLink to="/faq" className="hover:text-green-600">FAQ</NavLink></li>
          </ul>
        </div>

        {/* Category */}
        <div>
          <h3 className="font-bold mb-4 relative">
            CATEGORY
            <span className="block w-10 h-1 bg-yellow-500 mt-1"></span>
          </h3>
          <ul className="space-y-2">
            <li><NavLink to="/category/fashion" className="hover:text-green-600">Fashion</NavLink></li>
            <li><NavLink to="/category/shoes" className="hover:text-green-600">Shoes</NavLink></li>
            <li><NavLink to="/category/cosmetic" className="hover:text-green-600">Cosmetic</NavLink></li>
            <li><NavLink to="/category/mobile" className="hover:text-green-600">Mobile</NavLink></li>
            <li><NavLink to="/category/electronics" className="hover:text-green-600">Electronics</NavLink></li>
            <li><NavLink to="/category/bags" className="hover:text-green-600">Bags</NavLink></li>
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h3 className="font-bold mb-4 relative">
            CONTACT US
            <span className="block w-10 h-1 bg-yellow-500 mt-1"></span>
          </h3>
          <ul className="space-y-3">
            <li className="flex items-center"><FaMapMarkerAlt className="mr-2 text-green-600" /> Fiot Fashion Demo Store India-3654123</li>
            <li className="flex items-center"><FaPhoneAlt className="mr-2 text-green-600" /> Call Us: 123-456-7898</li>
            <li className="flex items-center"><FaEnvelope className="mr-2 text-green-600" /> Email: support@fiot.com</li>
            <li className="flex items-center"><FaFax className="mr-2 text-green-600" /> Fax: 123456</li>
          </ul>
        </div>
      </div>

      {/* Bottom Nav */}
      <div className="bg-white border-t">
        <div className="container mx-auto px-6 py-4 flex flex-wrap justify-center gap-4 text-sm">
          {["Mens", "Womens", "Clothing", "Accessories", "Featured", "Service", "Cart", "My Order"].map((link) => (
            <NavLink
              key={link}
              to={`/${link.toLowerCase().replace(" ", "-")}`}
              className={({ isActive }) =>
                isActive ? "text-green-600 font-medium" : "hover:text-green-600"
              }
            >
              {link}
            </NavLink>
          ))}
        </div>
      </div>

      {/* Copyright */}
      <div className="bg-gray-900 text-gray-400 text-center py-4 text-sm">
        © 2018-19 THEMEFOREST POWERED BY PIXELSTRAP
      </div>
    </footer>
  );
};

export default Footer;
