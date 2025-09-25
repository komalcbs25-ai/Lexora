import { Link } from "react-router-dom";
import { AiOutlineClose } from "react-icons/ai";

export default function MenuModal({ isOpen, onClose }) {
  return (
    <div
      className={`fixed inset-0 z-50 flex transition-transform duration-300 ${
        isOpen ? "translate-x-0" : "-translate-x-full"
      }`}
    >
      {/* Overlay */}
      <div
        className={`fixed inset-0  transition-opacity duration-300 ${
          isOpen ? "bg-opacity-40" : "bg-opacity-0 pointer-events-none"
        }`}
        onClick={onClose}
      ></div>

      {/* Sidebar Drawer */}
      <div
        className={`relative bg-white w-64 h-full shadow-lg p-6 transform transition-transform duration-300 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Close Button */}
        <button
          className="absolute top-4 right-4 text-gray-600 hover:text-red-500"
          onClick={onClose}
        >
          <AiOutlineClose size={24} />
        </button>

        {/* Menu Items */}
        <nav className="mt-10 space-y-4 text-lg font-semibold">
          <Link to="/" onClick={onClose} className="block hover:text-orange-500">
            🏠 Home
          </Link>
          <Link
            to="/shop"
            onClick={onClose}
            className="block hover:text-orange-500"
          >
            🛍 Shop
          </Link>
          <Link
            to="/product"
            onClick={onClose}
            className="block hover:text-orange-500"
          >
            📦 Product
          </Link>
          <Link
            to="/cart"
            onClick={onClose}
            className="block hover:text-orange-500"
          >
            🛒 Cart
          </Link>
          <Link
            to="/orders"
            onClick={onClose}
            className="block hover:text-orange-500"
          >
            📑 Orders
          </Link>
          <Link
            to="/profile"
            onClick={onClose}
            className="block hover:text-orange-500"
          >
            👤 Profile
          </Link>
        </nav>
      </div>
    </div>
  );
}
