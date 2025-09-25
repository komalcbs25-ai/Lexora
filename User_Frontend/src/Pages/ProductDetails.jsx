import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FaHeart, FaRegHeart, FaStar, FaStarHalfAlt, FaRegStar, FaSpinner } from 'react-icons/fa';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import Back from '../Component/Back';

// Make sure API_BASE_URL is correctly imported or defined
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const ProductDetails = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [isFavorite, setIsFavorite] = useState(false);
  const [activeTab, setActiveTab] = useState('description');
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const { user } = useAuth();

  // Fetch product details
  useEffect(() => {
    const fetchProductDetails = async () => {
      try {
        setLoading(true);
        setError(null); // Reset error state before fetching
        
        console.log(`Fetching product with ID: ${id}`);
        
        // Use the public endpoint that doesn't require authentication
        const response = await axios.get(`${API_BASE_URL}/products/public/${id}`);
        
        if (response.data.success) {
          console.log('Product data received:', response.data);
          const productData = response.data.product;
          
          if (!productData) {
            setError('Product data is empty');
            return;
          }
          
          setProduct(productData);
          
          // Set default selected variant if variants exist
          if (productData.variants && productData.variants.length > 0) {
            setSelectedVariant(productData.variants[0]);
          }
          
          // If user is logged in, check if product is in wishlist
          if (user) {
            try {
              const token = localStorage.getItem('User_Token');
              const wishlistResponse = await axios.get(`${API_BASE_URL}/wishlist/check/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
              });
              
              if (wishlistResponse.data.success && wishlistResponse.data.isInWishlist) {
                setIsFavorite(true);
              }
            } catch (wishlistError) {
              console.error('Error checking wishlist status:', wishlistError);
              // Don't set error state for wishlist check failure
            }
          }
        } else {
          console.error('API returned success:false', response.data);
          setError(response.data.message || 'Failed to load product details');
        }
      } catch (err) {
        console.error('Error fetching product:', err);
        
        // More detailed error handling
        if (err.response) {
          console.error('Error response data:', err.response.data);
          console.error('Error response status:', err.response.status);
          setError(`Server error: ${err.response.data.message || err.response.statusText || 'Unknown error'}`);
        } else if (err.request) {
          console.error('Error request:', err.request);
          setError('No response from server. Please check your connection.');
        } else {
          setError(`Error: ${err.message}`);
        }
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchProductDetails();
    } else {
      setError('Product ID is missing');
      setLoading(false);
    }
  }, [id, user]);

  const handleQuantityChange = (e) => {
    const value = parseInt(e.target.value);
    if (value > 0 && value <= (selectedVariant?.stock || product?.stock || 10)) {
      setQuantity(value);
    }
  };
  
  const incrementQuantity = () => {
    if (quantity < (selectedVariant?.stock || product?.stock || 10)) {
      setQuantity(quantity + 1);
    }
  };
  
  const decrementQuantity = () => {
    if (quantity > 1) {
      setQuantity(quantity - 1);
    }
  };
  
  const toggleFavorite = async () => {
    if (!user) {
      toast.info('Please login to add items to your wishlist');
      return;
    }
    
    try {
      const token = localStorage.getItem('User_Token');
      
      if (isFavorite) {
        // Remove from wishlist
        await axios.delete(`${API_BASE_URL}/wishlist/remove/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        
        toast.success('Removed from wishlist');
      } else {
        // Add to wishlist
        await axios.post(
          `${API_BASE_URL}/wishlist/add`,
          { productId: id },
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
  
  const handleVariantSelect = (variant) => {
    setSelectedVariant(variant);
    setQuantity(1); // Reset quantity when changing variants
  };
  
  const addToCart = async () => {
    if (!product) return;
    
    try {
      if (user) {
        // Add to cart in database if user is logged in
        const token = localStorage.getItem('User_Token');
        
        const payload = {
          productId: product._id,
          quantity: quantity
        };
        
        // Add variant ID if a variant is selected
        if (selectedVariant && selectedVariant._id) {
          payload.variantId = selectedVariant._id;
        }
        
        const response = await axios.post(
          `${API_BASE_URL}/cart/add`,
          payload,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );
        
        if (response.data.success) {
          toast.success('Product added to cart');
        } else {
          toast.error(response.data.message || 'Failed to add product to cart');
        }
      } else {
        // Add to cart in localStorage if user is not logged in
        const cart = JSON.parse(localStorage.getItem('Shah_Cart') || '[]');
        
        // Get product image
        let productImage = '';
        if (selectedVariant && selectedVariant.images && selectedVariant.images.length > 0) {
          productImage = selectedVariant.images[0].url;
        } else if (product.featuredImage && product.featuredImage.url) {
          productImage = product.featuredImage.url;
        } else if (product.gallery && product.gallery.length > 0) {
          productImage = product.gallery[0].url;
        }
        
        // Check if product already exists in cart
        const existingItemIndex = cart.findIndex(item => {
          if (!item.product) return false;
          
          // If variant is selected, match both product and variant
          if (selectedVariant && selectedVariant._id) {
            return item.product._id === product._id && item.variantId === selectedVariant._id;
          }
          
          // Otherwise just match product
          return item.product._id === product._id;
        });
        
        if (existingItemIndex !== -1) {
          // Update quantity if product already exists
          cart[existingItemIndex].quantity += quantity;
        } else {
          // Add new item if product doesn't exist
          cart.push({
            product: {
              _id: product._id,
              name: product.name,
              slug: product.slug || product._id,
              price: selectedVariant ? (selectedVariant.salePrice || selectedVariant.price) : (product.salePrice || product.price || product.basePrice),
              images: [productImage],
              category: product.category || '',
              brand: product.brand || ''
            },
            variantId: selectedVariant ? selectedVariant._id : null,
            variantName: selectedVariant ? selectedVariant.name : null,
            quantity: quantity
          });
        }
        
        localStorage.setItem('Shah_Cart', JSON.stringify(cart));
        toast.success('Product added to cart');
      }
    } catch (error) {
      console.error('Error adding to cart:', error);
      toast.error('Failed to add product to cart');
    }
  };
  
  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;
    
    for (let i = 1; i <= 5; i++) {
      if (i <= fullStars) {
        stars.push(<FaStar key={i} className="text-yellow-400" />);
      } else if (i === fullStars + 1 && hasHalfStar) {
        stars.push(<FaStarHalfAlt key={i} className="text-yellow-400" />);
      } else {
        stars.push(<FaRegStar key={i} className="text-yellow-400" />);
      }
    }
    
    return stars;
  };
  
  // Get product images based on selected variant or product
  const getProductImages = () => {
    if (!product) return [];
    
    // If a variant is selected and has images, use those
    if (selectedVariant && selectedVariant.images && selectedVariant.images.length > 0) {
      return selectedVariant.images.map(img => typeof img === 'string' ? img : img.url || '');
    }
    
    // Otherwise use product gallery
    if (product.gallery && product.gallery.length > 0) {
      return product.gallery.map(img => typeof img === 'string' ? img : img.url || '');
    }
    
    // Fallback to featured image
    if (product.featuredImage) {
      return [typeof product.featuredImage === 'string' ? product.featuredImage : product.featuredImage.url || ''];
    }
    
    // Default placeholder
    return ['https://via.placeholder.com/600x400?text=No+Image+Available'];
  };
  
  // Get current price based on selected variant or product
  const getCurrentPrice = () => {
    if (selectedVariant) {
      return {
        price: selectedVariant.price || 0,
        salePrice: selectedVariant.salePrice || null
      };
    }
    
    return {
      price: product?.basePrice || product?.price || 0,
      salePrice: product?.salePrice || null
    };
  };
  
  // Get current stock based on selected variant or product
  const getCurrentStock = () => {
    if (selectedVariant) {
      return selectedVariant.stock || 0;
    }
    
    return product?.stock || 0;
  };
  
  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8 flex justify-center items-center min-h-[60vh]">
        <FaSpinner className="animate-spin text-pink-600 text-3xl" />
      </div>
    );
  }
  
  if (error || !product) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="bg-red-100 p-4 rounded-md text-red-700 mb-4">
          <h2 className="text-lg font-semibold mb-2">Error</h2>
          <p>{error || 'Product not found'}</p>
        </div>
        <div className="mt-4">
          <button 
            onClick={() => window.location.reload()}
            className="bg-pink-600 text-white px-4 py-2 rounded-md mr-4 hover:bg-pink-700"
          >
            Retry
          </button>
          <a 
            href="/products" 
            className="text-pink-600 hover:text-pink-700"
          >
            Return to Products
          </a>
        </div>
      </div>
    );
  }
  
  const productImages = getProductImages();
  const { price, salePrice } = getCurrentPrice();
  const stock = getCurrentStock();
  const discountPercentage = salePrice ? Math.round((1 - salePrice / price) * 100) : 0;
  
  return (
    <div>
      <Back />
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          {/* Product Images */}
          <div>
            <div className="bg-gray-100 rounded-lg overflow-hidden mb-4 h-96 flex items-center justify-center">
              <img 
                src={productImages[selectedImage]} 
                alt={product.name} 
                className="object-contain h-full w-full"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = 'https://via.placeholder.com/600x400?text=Product+Image';
                }}
              />
            </div>
            <div className="grid grid-cols-4 gap-2">
              {productImages.map((image, index) => (
                <div 
                  key={index} 
                  className={`bg-gray-100 rounded-lg overflow-hidden h-24 cursor-pointer border-2 ${
                    selectedImage === index ? 'border-pink-500' : 'border-transparent'
                  }`}
                  onClick={() => setSelectedImage(index)}
                >
                  <img 
                    src={image} 
                    alt={`${product.name} ${index + 1}`} 
                    className="object-contain h-full w-full"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = 'https://via.placeholder.com/300?text=Product+Image';
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
          
          {/* Product Info */}
          <div>
            <h1 className="text-3xl font-bold mb-2">{product.name}</h1>
            <p className="text-gray-600 mb-4">
              {product.categories && product.categories.length > 0 
                ? (typeof product.categories[0] === 'string' 
                  ? product.categories[0] 
                  : product.categories[0].name)
                : product.category || 'Uncategorized'}
            </p>
            
            <div className="flex items-center mb-4">
              <div className="flex mr-2">
                {renderStars(product.rating || 0)}
              </div>
              <span className="text-gray-600">({product.reviewCount || 0} reviews)</span>
            </div>
            
            <div className="mb-6">
              {salePrice ? (
                <div className="flex items-center">
                  <span className="text-2xl font-bold text-pink-600 mr-2">₹{salePrice}</span>
                  <span className="text-gray-500 line-through">₹{price}</span>
                  {discountPercentage > 0 && (
                    <span className="ml-2 bg-pink-100 text-pink-800 text-xs font-medium px-2 py-1 rounded">
                      {discountPercentage}% OFF
                    </span>
                  )}
                </div>
              ) : (
                <span className="text-2xl font-bold text-pink-600">₹{price}</span>
              )}
            </div>
            
            <p className="text-gray-700 mb-6">{product.shortDescription || product.description}</p>
            
            {/* Variant Selection */}
            {product.variants && product.variants.length > 1 && (
              <div className="mb-6">
                <h3 className="text-sm font-medium text-gray-700 mb-2">Variants</h3>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((variant) => (
                    <button
                      key={variant._id || variant.sku}
                      onClick={() => handleVariantSelect(variant)}
                      className={`px-3 py-2 border rounded-md text-sm ${
                        selectedVariant && (selectedVariant._id === variant._id || selectedVariant.sku === variant.sku)
                          ? 'border-pink-500 bg-pink-50 text-pink-700'
                          : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                      } ${variant.stock <= 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
                      disabled={variant.stock <= 0}
                    >
                      {variant.name || `${variant.attributes?.size || ''} ${variant.attributes?.color || ''}`}
                      {variant.stock <= 0 && ' (Out of Stock)'}
                    </button>
                  ))}
                </div>
              </div>
            )}
            
            <div className="mb-6">
              <div className="flex items-center mb-2">
                <span className="text-gray-700 mr-2">Availability:</span>
                {stock > 0 ? (
                  <span className="text-green-600">In Stock ({stock} available)</span>
                ) : (
                  <span className="text-red-600">Out of Stock</span>
                )}
              </div>
            </div>
            
            <div className="flex items-center mb-8">
              <div className="flex items-center border border-gray-300 rounded-md mr-4">
                <button 
                  onClick={decrementQuantity}
                  className="px-3 py-2 text-gray-600 hover:bg-gray-100"
                  disabled={stock <= 0}
                >
                  -
                </button>
                <input 
                  type="number" 
                  value={quantity}
                  onChange={handleQuantityChange}
                  className="w-12 text-center border-x border-gray-300 py-2 focus:outline-none"
                  disabled={stock <= 0}
                />
                <button 
                  onClick={incrementQuantity}
                  className="px-3 py-2 text-gray-600 hover:bg-gray-100"
                  disabled={stock <= 0 || quantity >= stock}
                >
                  +
                </button>
              </div>
              
              <button 
                onClick={addToCart}
                disabled={stock <= 0}
                className={`bg-pink-600 text-white px-6 py-2 rounded-md font-medium transition-colors flex-grow ${
                  stock > 0 ? 'hover:bg-pink-700' : 'opacity-50 cursor-not-allowed'
                }`}
              >
                Add to Cart
              </button>
              
              <button 
                onClick={toggleFavorite}
                className="ml-4 p-2 rounded-full border border-gray-300 hover:bg-gray-100 transition-colors"
              >
                {isFavorite ? (
                  <FaHeart className="text-pink-600" />
                ) : (
                  <FaRegHeart className="text-gray-600" />
                )}
              </button>
            </div>
          </div>
        </div>
        
        {/* Product Tabs */}
        <div className="mb-12">
          <div className="border-b border-gray-200 mb-6">
            <nav className="flex space-x-8">
              <button
                onClick={() => setActiveTab('description')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'description'
                    ? 'border-pink-600 text-pink-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Description
              </button>
              <button
                onClick={() => setActiveTab('details')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'details'
                    ? 'border-pink-600 text-pink-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Details
              </button>
              <button
                onClick={() => setActiveTab('usage')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'usage'
                    ? 'border-pink-600 text-pink-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                How to Use
              </button>
              <button
                onClick={() => setActiveTab('reviews')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'reviews'
                    ? 'border-pink-600 text-pink-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Reviews ({product.reviewCount || 0})
              </button>
            </nav>
          </div>
          
          <div className="prose max-w-none">
            {activeTab === 'description' && (
              <div>
                <p>{product.description}</p>
              </div>
            )}
            
            {activeTab === 'details' && (
              <div>
                <h3 className="text-lg font-medium mb-2">Product Details</h3>
                <p>{product.details}</p>
                <h3 className="text-lg font-medium mt-4 mb-2">Ingredients</h3>
                <p>{product.ingredients}</p>
              </div>
            )}
            
            {activeTab === 'usage' && (
              <div>
                <h3 className="text-lg font-medium mb-2">How to Use</h3>
                <p>{product.usage}</p>
              </div>
            )}
            
            {activeTab === 'reviews' && (
              <div>
                <h3 className="text-lg font-medium mb-4">Customer Reviews</h3>
                <p className="text-gray-600">Reviews will be displayed here.</p>
              </div>
            )}
          </div>
        </div>
        
        {/* Related Products */}
        <div>
          <h2 className="text-2xl font-semibold mb-6">You May Also Like</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Sample related products */}
            {[1, 2, 3, 4].map((item) => (
              <div key={item} className="bg-white rounded-lg shadow-md overflow-hidden">
                <div className="h-48 bg-gray-200"></div>
                <div className="p-4">
                  <h3 className="font-medium">Related Product</h3>
                  <p className="text-gray-600 text-sm mb-2">Category</p>
                  <p className="text-pink-600 font-bold">₹399</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
