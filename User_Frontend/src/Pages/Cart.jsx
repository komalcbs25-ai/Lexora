import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaTrash, FaMinus, FaPlus, FaArrowLeft } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { toast } from 'react-toastify';
import Back from '../Component/Back';

const Cart = () => {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [subtotal, setSubtotal] = useState(0);
  const [shipping, setShipping] = useState(0);
  const [total, setTotal] = useState(0);
  const { user } = useAuth();
  const navigate = useNavigate();
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

  useEffect(() => {
    fetchCartItems();
  }, [user]);

  useEffect(() => {
    // Calculate totals whenever cart items change
    calculateTotals();
  }, [cartItems]);

  const fetchCartItems = async () => {
    try {
      setLoading(true);
      
      if (user) {
        // Fetch from API if user is logged in
        const token = localStorage.getItem('User_Token');
        
        try {
          const response = await axios.get(`${API_BASE_URL}/cart`, {
            headers: {
              Authorization: `Bearer ${token}`
            }
          });
          
          if (response.data.success) {
            setCartItems(response.data.items);
          } else {
            setError('Failed to fetch cart items');
          }
        } catch (apiError) {
          console.error('API Error:', apiError);
          // Fallback to empty cart if API fails
          setCartItems([]);
          setError('Failed to connect to server. Using local cart.');
        }
      } else {
        // Get from localStorage if user is not logged in
        const localCart = JSON.parse(localStorage.getItem('Shah_Cart') || '[]');
        setCartItems(localCart);
      }
    } catch (error) {
      setError('An error occurred while fetching your cart');
      console.error('Cart fetch error:', error);
      // Ensure we have at least an empty array
      setCartItems([]);
    } finally {
      setLoading(false);
    }
  };

  const calculateTotals = () => {
    const itemsSubtotal = cartItems.reduce((total, item) => {
      const price = item.product?.price || 0;
      const quantity = item.quantity || 0;
      return total + (price * quantity);
    }, 0);
    
    setSubtotal(itemsSubtotal);
    
    // Calculate shipping (free over ₹500, otherwise ₹50)
    const shippingCost = itemsSubtotal > 500 ? 0 : 50;
    setShipping(shippingCost);
    
    // Calculate total
    setTotal(itemsSubtotal + shippingCost);
  };

  const updateQuantity = async (itemId, newQuantity, productId) => {
    if (newQuantity < 1) return;
    
    try {
      if (user) {
        // Update in API if user is logged in
        const token = localStorage.getItem('User_Token');
        
        const response = await axios.put(
          `${API_BASE_URL}/cart/update-quantity`,
          { 
            itemId,
            quantity: newQuantity 
          },
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );
        
        if (response.data.success) {
          // Update local state
          setCartItems(cartItems.map(item => 
            item._id === itemId ? { ...item, quantity: newQuantity } : item
          ));
        } else {
          toast.error('Failed to update quantity');
        }
      } else {
        // Update in localStorage if user is not logged in
        const updatedCart = cartItems.map(item => 
          (item._id === itemId || (productId && item.product._id === productId)) 
            ? { ...item, quantity: newQuantity } 
            : item
        );
        
        setCartItems(updatedCart);
        localStorage.setItem('Shah_Cart', JSON.stringify(updatedCart));
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update quantity');
    }
  };

  const removeItem = async (itemId, productId) => {
    try {
      setLoading(true);
      
      if (user) {
        // Remove from API if user is logged in
        const token = localStorage.getItem('User_Token');
        
        const response = await axios.delete(`${API_BASE_URL}/cart/item/${itemId}`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        
        if (response.data.success) {
          // Remove item from local state
          setCartItems(cartItems.filter(item => item._id !== itemId));
          toast.success('Item removed from cart');
        } else {
          toast.error('Failed to remove item');
        }
      } else {
        // Remove from localStorage if user is not logged in
        const updatedCart = cartItems.filter(item => 
          item._id !== itemId && (!productId || (item.product && item.product._id !== productId))
        );
        
        setCartItems(updatedCart);
        localStorage.setItem('Shah_Cart', JSON.stringify(updatedCart));
        toast.success('Item removed from cart');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to remove item');
      console.error('Error removing item:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCheckout = () => {
    if (cartItems.length === 0) {
      toast.error('Your cart is empty');
      return;
    }
    
    if (user) {
      // If user is logged in, go to regular checkout
      navigate('/checkout');
    } else {
      // If user is not logged in, show options or redirect to guest checkout
      navigate('/guest-checkout');
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8 flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-pink-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="bg-red-100 p-4 rounded-md text-red-700 mb-4">
          {error}
        </div>
        <Link to="/products" className="text-pink-600 hover:text-pink-700 flex items-center">
          <FaArrowLeft className="mr-2" /> Continue Shopping
        </Link>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <div className="bg-white rounded-lg shadow-md p-8 max-w-md mx-auto">
          <h2 className="text-2xl font-bold mb-4">Your Cart is Empty</h2>
          <p className="text-gray-600 mb-6">Looks like you haven't added any products to your cart yet.</p>
          <Link 
            to="/products" 
            className="bg-pink-600 text-white py-2 px-6 rounded-md font-medium hover:bg-pink-700 transition-colors inline-block"
          >
            Start Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
    <Back />
    <div className="container mx-auto px-4 py-8">
     
      <h1 className="text-3xl font-bold mb-8 text-gray-800">Your Shopping Cart</h1>
      
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Cart Items */}
        <div className="lg:w-2/3">
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="p-4 border-b">
              <h2 className="text-xl font-semibold">Cart Items ({cartItems.length})</h2>
            </div>
            
            <div className="divide-y">
              {cartItems.map(item => {
                // Ensure we have valid product data
                const product = item.product || {};
                const productId = product._id || '';
                const productName = product.name || 'Product';
                const productPrice = product.price || 0;
                const productCategory = product.category || '';
                
                // Get product image with fallbacks
                let productImage = '/images/placeholder-product.png';
                if (product.images && product.images.length > 0) {
                  productImage = typeof product.images[0] === 'string' 
                    ? product.images[0] 
                    : product.images[0]?.url || '/images/placeholder-product.png';
                } else if (product.featuredImage && product.featuredImage.url) {
                  productImage = product.featuredImage.url;
                }
                
                return (
                  <div key={item._id || productId} className="p-4 flex flex-col sm:flex-row items-center">
                    {/* Product Image */}
                    <div className="w-24 h-24 flex-shrink-0 mr-4 mb-4 sm:mb-0">
                      <img 
                        src={productImage} 
                        alt={productName} 
                        className="w-full h-full object-cover rounded-md"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = 'https://via.placeholder.com/300?text=Product+Image';
                        }}
                      />
                    </div>
                    
                    {/* Product Details */}
                    <div className="flex-grow">
                      <Link to={`/products/${productId}`} className="text-lg font-medium text-gray-800 hover:text-pink-600">
                        {productName}
                      </Link>
                      <p className="text-gray-500 text-sm mb-2">{productCategory}</p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center border rounded-md">
                          <button 
                            onClick={() => updateQuantity(item._id, item.quantity - 1, productId)}
                            className="px-3 py-1 text-gray-600 hover:text-pink-600"
                          >
                            <FaMinus size={12} />
                          </button>
                          <span className="px-3 py-1 border-x">{item.quantity}</span>
                          <button 
                            onClick={() => updateQuantity(item._id, item.quantity + 1, productId)}
                            className="px-3 py-1 text-gray-600 hover:text-pink-600"
                          >
                            <FaPlus size={12} />
                          </button>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-semibold">₹{(productPrice * item.quantity).toFixed(2)}</p>
                          <p className="text-sm text-gray-500">₹{productPrice.toFixed(2)} each</p>
                        </div>
                      </div>
                    </div>
                    
                    {/* Remove Button */}
                    <button 
                      onClick={() => removeItem(item._id, productId)}
                      className="ml-4 text-red-500 hover:text-red-700"
                      aria-label="Remove item"
                    >
                      <FaTrash />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
          
          <div className="mt-4">
            <Link to="/products" className="text-pink-600 hover:text-pink-700 flex items-center">
              <FaArrowLeft className="mr-2" /> Continue Shopping
            </Link>
          </div>
        </div>
        
        {/* Order Summary */}
        <div className="lg:w-1/3">
          <div className="bg-white rounded-lg shadow-md p-6 sticky top-24">
            <h2 className="text-xl font-semibold mb-4">Order Summary</h2>
            
            <div className="space-y-3 mb-6">
              <div className="flex justify-between">
                <span className="text-gray-600">Subtotal</span>
                <span className="font-medium">₹{subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Shipping</span>
                <span className="font-medium">
                  {shipping === 0 ? 'Free' : `₹${shipping.toFixed(2)}`}
                </span>
              </div>
              {shipping === 0 && (
                <div className="text-green-600 text-sm">
                  You've qualified for free shipping!
                </div>
              )}
              <div className="border-t pt-3 mt-3">
                <div className="flex justify-between font-bold">
                  <span>Total</span>
                  <span>₹{total.toFixed(2)}</span>
                </div>
              </div>
            </div>
            
            <button
              onClick={handleCheckout}
              className="w-full bg-pink-600 text-white py-3 rounded-md font-medium hover:bg-pink-700 transition-colors"
            >
              Proceed to Checkout
            </button>
          </div>
        </div>
      </div>
    </div>
    </div>
  );
};

export default Cart;
