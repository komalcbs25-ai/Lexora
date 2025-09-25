import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaTrash, FaShoppingCart, FaRegHeart } from 'react-icons/fa';
import { toast } from 'react-toastify';
import Back from '../Component/Back.jsx';
import { API_BASE_URL } from '../config/config.js';

export default function Wishlist() {
  const [wishlistItems, setWishlistItems] = useState([]);
  
  // console.log (API_BASE_URL)
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadWishlistItems();
  }, []);

  const loadWishlistItems = () => {
    setLoading(true);
    try {
      const wishlistFromStorage = localStorage.getItem('wishlist');
      if (!wishlistFromStorage) {
        setWishlistItems([]);
        return;
      }

      const items = JSON.parse(wishlistFromStorage);
      
      // Ensure items is an array
      if (!Array.isArray(items)) {
        console.error('Wishlist is not an array:', items);
        setWishlistItems([]);
        return;
      }

      // Validate each item
      const validItems = items.filter(item => item && item._id && item.name && item.price && item.image);
      setWishlistItems(validItems);
    } catch (error) {
      console.error('Error loading wishlist:', error);
      toast.error('Failed to load wishlist');
      setWishlistItems([]);
    } finally {
      setLoading(false);
    }
  };

  const removeFromWishlist = (productId) => {
    try {
      const updatedWishlist = wishlistItems.filter(item => item._id !== productId);
      setWishlistItems(updatedWishlist);
      localStorage.setItem('wishlist', JSON.stringify(updatedWishlist));
      toast.success('Item removed from wishlist');
    } catch (error) {
      console.error('Error removing from wishlist:', error);
      toast.error('Failed to remove item');
    }
  };

  const addToCart = (item) => {
    try {
      const cartItems = JSON.parse(localStorage.getItem('cart') || '[]');
      const existingItem = cartItems.find(cartItem => cartItem._id === item._id);

      let updatedCart;
      if (existingItem) {
        updatedCart = cartItems.map(cartItem =>
          cartItem._id === item._id ? { ...cartItem, quantity: cartItem.quantity + 1 } : cartItem
        );
      } else {
        updatedCart = [...cartItems, { ...item, quantity: 1 }];
      }

      localStorage.setItem('cart', JSON.stringify(updatedCart));
      removeFromWishlist(item._id);
      toast.success('Added to cart!');
    } catch (error) {
      console.error('Error adding to cart:', error);
      toast.error('Failed to add to cart');
    }
  };

  const clearWishlist = () => {
    try {
      localStorage.setItem('wishlist', '[]');
      setWishlistItems([]);
      toast.success('Wishlist cleared');
    } catch (error) {
      console.error('Error clearing wishlist:', error);
      toast.error('Failed to clear wishlist');
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  if (!wishlistItems.length) {
    return (
      <>
        <Back />
        <div className="min-h-[60vh] flex flex-col items-center justify-center p-4">
          <FaRegHeart className="text-gray-300 text-6xl mb-4" />
          <h2 className="text-2xl font-semibold text-gray-700 mb-2">Your Wishlist is Empty</h2>
          <p className="text-gray-500 text-center mb-6">
            Add items you love to your wishlist and revisit them anytime.
          </p>
          <Link 
            to="/products" 
            className="bg-orange-500 text-white px-6 py-2 rounded-md hover:bg-orange-600 transition-colors"
          >
            Explore Products
          </Link>
        </div>
      </>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">
          My Wishlist ({wishlistItems.length} {wishlistItems.length === 1 ? 'item' : 'items'})
        </h1>
        <button
          onClick={clearWishlist}
          className="text-red-500 hover:text-red-600 text-sm font-medium"
        >
          Clear All
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {wishlistItems.map((item) => (
          <div 
            key={item._id} 
            className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow"
          >
            <div className="relative w-full h-64">
              <Link to={`/product/${item._id}`}>
                <img 
                  src={item.image} 
                  alt={item.name}
                  className="w-full h-full object-cover"
                  onError={(e) => { e.target.src = '/images/placeholder.png'; }}
                />
              </Link>
              <button
                onClick={() => removeFromWishlist(item._id)}
                className="absolute top-2 right-2 p-2 bg-white rounded-full shadow-md hover:bg-red-50"
                title="Remove from wishlist"
              >
                <FaTrash className="text-red-500 w-4 h-4" />
              </button>
            </div>

            <div className="p-4">
              <Link 
                to={`/product/${item._id}`}
                className="text-gray-800 font-medium hover:text-orange-500 line-clamp-2 mb-2 block"
              >
                {item.name}
              </Link>
              
              <div className="flex items-center justify-between mb-4">
                <div className="text-gray-900 font-bold">
                  ₹{typeof item.price === 'number' ? item.price.toLocaleString() : item.price}
                </div>
                {item.originalPrice && item.originalPrice > item.price && (
                  <div className="text-gray-500 line-through text-sm">
                    ₹{item.originalPrice.toLocaleString()}
                  </div>
                )}
              </div>

              <button
                onClick={() => addToCart(item)}
                className="w-full bg-orange-500 text-white py-2 rounded-md hover:bg-orange-600 transition-colors flex items-center justify-center gap-2"
              >
                <FaShoppingCart className="w-4 h-4" />
                Add to Cart
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
