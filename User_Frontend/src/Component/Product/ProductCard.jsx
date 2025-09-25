import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaHeart, FaRegHeart, FaShoppingCart, FaStar } from 'react-icons/fa';
import { toast } from 'react-toastify';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { API_BASE_URL } from '../../config/config';

const ProductCard = ({ product }) => {
  
  const [isFavorite, setIsFavorite] = useState(false);
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const { user } = useAuth();
  
  // Ensure we have a valid product object
  useEffect(() => {
    if (product) {
      setIsFavorite(product.isInWishlist || false);
    }
  }, [product]);

  if (!product) {
    return null;
  }
  
  // Safely destructure product properties with fallbacks
  const {
    _id = '',
    name = 'Product Name',
    slug = '',
    price = 0,
    basePrice = 0,
    salePrice = 0,
    images = [],
    rating = 0,
    reviewCount = 0,
    isNew = true,
    isBestseller = true,
    description = '',
    stockStatus = 'inStock'
  } = product;
  
  // Get product image with proper fallbacks
  const getProductImage = () => {
    // First check if images array exists and has items
    if (images && images.length > 0) {
      // Handle both string URLs and object URLs
      return typeof images[0] === 'string' ? images[0] : images[0]?.url || '/images/placeholder-product.png';
    }
    
    // Fallback to featuredImage if available
    if (product.featuredImage && product.featuredImage.url) {
      return product.featuredImage.url;
    }
    
    // Fallback to gallery if available
    if (product.gallery && product.gallery.length > 0 && product.gallery[0].url) {
      return product.gallery[0].url;
    }
    
    // Default placeholder
    return '/images/placeholder-product.png';
  };
  
  const productImage = getProductImage();
  
  // Calculate display price - handle different API response formats
  const displayPrice = salePrice || price || basePrice || 0;
  const originalPrice = basePrice > salePrice ? basePrice : null;
  
  // Get short description or truncate long description
  const shortDescription = description?.length > 100 
    ? description.substring(0, 100) + '...' 
    : description || '';
  
  // Get product size/volume if available
  const getProductSize = () => {
    if (product.size) return product.size;
    if (product.volume) return product.volume;
    if (product.weight) return product.weight;
    return product.dimensions || '50g'; // Default fallback
  };
  
  const productSize = getProductSize();
  
  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (stockStatus === 'outOfStock') {
      toast.error('This product is out of stock');
      return;
    }
    
    setIsAddingToCart(true);
    
    try {
      // Add to cart logic
      const cart = JSON.parse(localStorage.getItem('Lexora') || '[]');
      
      // Check if product already exists in cart
      const existingItemIndex = cart.findIndex(item => 
        item.product && (item.product._id === _id || item.product.id === _id)
      );
      
      if (existingItemIndex !== -1) {
        // Update quantity if product already exists
        cart[existingItemIndex].quantity += 1;
      } else {
        // Add new item if product doesn't exist
        cart.push({
          product: {
            _id: _id,
            id: _id, // Add both formats for compatibility
            name,
            slug: slug || _id,
            price: displayPrice,
            basePrice: basePrice || displayPrice,
            salePrice: salePrice || 0,
            images: [productImage],
            category: product.category || '',
            brand: product.brand || ''
          },
          quantity: 1
        });
      }
      
      localStorage.setItem('Lexora', JSON.stringify(cart));
      
      // If user is logged in, also update cart in database
      if (user) {
        const token = localStorage.getItem('User_Token');
        
        await axios.post(
  `${API_BASE_URL}/cart/add`,
  { productId: _id, quantity: 1 },
  {
    headers: {
      Authorization: `Bearer ${token}`
    }
  }
);

      }
      
      toast.success('Product added to cart');
    } catch (error) {
      console.error('Error adding to cart:', error);
      toast.error('Failed to add product to cart');
    } finally {
      setIsAddingToCart(false);
    }
  };
  
  const toggleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!user) {
      toast.info('Please login to add items to your wishlist');
      return;
    }
    
    try {
      const token = localStorage.getItem('User_Token');
      
      if (isFavorite) {
        // Remove from wishlist
        await axios.delete(`${API_BASE_URL}/wishlist/remove/${_id}`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        
        toast.success('Removed from wishlist');
      } else {
        // Add to wishlist
        await axios.post(
          `${API_BASE_URL}/wishlist/add`,
          { productId: _id },
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );
        
        toast.success('Added to wishlist');
      }
      
      setIsFavorite(!isFavorite);
    } catch (error) {
      console.error('Error updating wishlist:', error);
      toast.error('Failed to update wishlist');
    }
  };
  
  return (
    <div className="relative bg-white rounded-lg border border-gray-200 overflow-hidden transition-all hover:shadow-md">
      {/* Bestseller badge */}
      {isBestseller && (
        <div className="absolute top-2 left-2 z-10 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded">
          BEST SELLER
        </div>
      )}
      
      {/* Wishlist button */}
      <button
        onClick={toggleWishlist}
        className="absolute top-2 right-2 z-10 p-1.5 rounded-full bg-white/80 hover:bg-white text-pink-600 transition-all"
      >
        {isFavorite ? <FaHeart /> : <FaRegHeart />}
      </button>
      
      {/* Product image */}
      <Link to={`/products/${slug || _id}`} className="block">
        <div className="relative pt-[100%] overflow-hidden bg-gray-50">
          <img
            src={productImage}
            alt={name}
            className="absolute top-0 left-0 w-full h-full object-contain p-4 transition-transform hover:scale-105"
            onError={(e) => {
              e.target.onerror = null;
              // e.target.src = 'https://via.placeholder.com/300?text=Product+Image';
            }}
          />
        </div>
      </Link>
      
      {/* Product info */}
      <div className="p-4">
        <Link to={`/products/${slug || _id}`} className="block">
          <h3 className="text-sm font-medium text-gray-800 mb-1 line-clamp-2 h-10">{name}</h3>
          
          {/* Short description */}
          <p className="text-xs text-gray-600 mb-2 line-clamp-2">{shortDescription}</p>
          
          {/* Product size */}
          <div className="text-sm text-gray-700 mb-2">{productSize}</div>
          
          {/* Rating */}
          <div className="flex items-center mb-2">
            <div className="flex text-amber-400">
              {[1, 2, 3, 4, 5].map((star) => (
                <FaStar
                  key={star}
                  className={`w-3 h-3 ${star <= Math.round(rating) ? 'text-amber-400' : 'text-gray-300'}`}
                />
              ))}
            </div>
            <span className="text-xs text-gray-500 ml-1">
              {reviewCount || 0} Reviews
            </span>
          </div>
          
          {/* Price */}
          <div className="text-lg font-bold text-gray-900 mb-3">₹{displayPrice}</div>
        </Link>
        
        {/* Add to cart button */}
        <button
          onClick={handleAddToCart}
          disabled={isAddingToCart || stockStatus === 'outOfStock'}
          className={`w-full py-2 px-4 rounded-md text-center text-sm font-medium uppercase transition-colors ${
            stockStatus === 'outOfStock'
              ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
              : 'bg-blue-500 text-white hover:bg-blue-600'
          }`}
        >
          {isAddingToCart ? (
            <span className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white inline-block"></span>
          ) : stockStatus === 'outOfStock' ? (
            'Out of Stock'
          ) : (
            'ADD TO CART'
          )}
        </button>
      </div>
    </div>
  );
};

export default ProductCard;
