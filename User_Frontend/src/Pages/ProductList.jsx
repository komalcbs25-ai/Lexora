import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import {
  FaHeart,
  FaRegHeart,
  FaFilter,
  FaTimes,
  FaStar,
  FaSpinner
} from 'react-icons/fa';
import debounce from 'lodash.debounce';

const ProductCard = ({ product, toggleFavorite }) => {
  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-200">
      <Link to={`/product/${product.id}`} className="block relative">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-48 object-cover"
          loading="lazy"
        />
        <button
          onClick={e => {
            e.preventDefault();
            toggleFavorite(product.id);
          }}
          className="absolute top-2 right-2 p-2 rounded-full bg-white shadow-md"
        >
          {product.isFavorite ? (
            <FaHeart className="text-pink-600" />
          ) : (
            <FaRegHeart className="text-gray-400" />
          )}
        </button>
        {product.originalPrice && (
          <span className="absolute top-2 left-2 bg-pink-600 text-white text-xs font-bold px-2 py-1 rounded">
            {Math.round((1 - product.price / product.originalPrice) * 100)}% OFF
          </span>
        )}
      </Link>

      <div className="p-4">
        <Link to={`/product/${product.id}`}>
          <h3 className="font-medium text-lg mb-1 hover:text-pink-600 transition-colors">
            {product.name}
          </h3>
        </Link>
        <p className="text-gray-500 text-sm mb-2">{product.category}</p>
        <div className="flex items-center mb-2">
          {Array.from({ length: 5 }, (_, i) => {
            const ratingValue = i + 1;
            return (
              <FaStar
                key={i}
                className={
                  ratingValue <= product.rating
                    ? "text-yellow-400"
                    : "text-gray-300"
                }
              />
            );
          })}
          <span className="text-gray-600 text-xs ml-2">({product.reviewCount})</span>
        </div>
        <div className="flex items-center space-x-2">
          <span className="font-bold text-pink-600 text-lg">₹{product.price}</span>
          {product.originalPrice && (
            <span className="text-gray-400 text-sm line-through">₹{product.originalPrice}</span>
          )}
        </div>
      </div>
    </div>
  );
}

const ProductList = () => {
  const { categoryId, subcategoryId } = useParams();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const searchQueryParam = searchParams.get('q') || '';

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [filters, setFilters] = useState({
    priceMin: 0,
    priceMax: 5000,
    ratings: [],          // e.g. [4,3] means 4 & up, 3 & up etc
    categories: [],        // array of category strings
  });

  const [sortBy, setSortBy] = useState('featured');
  const [showFilters, setShowFilters] = useState(false);
  const [searchTerm, setSearchTerm] = useState(searchQueryParam);

  // Placeholder categories (you will replace this with your API categories)
  const allCategories = [
    'T-Shirts',
  'Shoes',
  'Fashion',
  'Electronics',
  'Jewellery',
  'Home Appliances',
  ];

  // Replace mockProducts with API fetch later
  const mockProducts = [ /* your mock product objects */ ];

  // Debounced search to avoid frequent filtering
  const debouncedSearch = useMemo(() => debounce((val, cb) => cb(val), 300), []);

  useEffect(() => {
    setLoading(true);

    let filtered = [...mockProducts];

    // Filter by category / subcategory
    if (categoryId) {
      const formattedCategory = categoryId
        .split('-')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
      filtered = filtered.filter(p =>
        p.category.toLowerCase() === formattedCategory.toLowerCase()
      );
    }
    if (subcategoryId) {
      const formattedSub = subcategoryId
        .split('-')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
      filtered = filtered.filter(p =>
        p.subcategory && p.subcategory.toLowerCase() === formattedSub.toLowerCase()
      );
    }

    // Filter by categories checkbox
    if (filters.categories.length > 0) {
      filtered = filtered.filter(p =>
        filters.categories.includes(p.category)
      );
    }

    // Filter by price
    filtered = filtered.filter(p =>
      p.price >= filters.priceMin && p.price <= filters.priceMax
    );

    // Filter by ratings
    if (filters.ratings.length > 0) {
      filtered = filtered.filter(p =>
        filters.ratings.some(r => p.rating >= r)
      );
    }

    // Search
    if (searchTerm) {
      filtered = filtered.filter(p =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Sorting
    switch (sortBy) {
      case 'price-low-high':
        filtered.sort((a, b) => a.price - b.price);
        break;
      case 'price-high-low':
        filtered.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        filtered.sort((a, b) => b.rating - a.rating);
        break;
      case 'newest':
        // if you have date field, sort by date; else placeholder
        break;
      default:
      // featured or default order
    }

    setProducts(filtered);
    setLoading(false);

    // Clean up debounce on unmount
    return () => {
      debouncedSearch.cancel();
    };
  }, [
    categoryId,
    subcategoryId,
    filters,
    sortBy,
    mockProducts,
    searchTerm
  ]);

  const toggleFavorite = productId => {
    setProducts(prev =>
      prev.map(p =>
        p.id === productId ? { ...p, isFavorite: !p.isFavorite } : p
      )
    );
  };

  const handleFilterChange = (type, value) => {
    setFilters(prev => {
      const newf = { ...prev };
      if (type === 'priceMin') newf.priceMin = value;
      else if (type === 'priceMax') newf.priceMax = value;
      else if (type === 'categories') {
        if (newf.categories.includes(value))
          newf.categories = newf.categories.filter(c => c !== value);
        else newf.categories.push(value);
      } else if (type === 'ratings') {
        if (newf.ratings.includes(value))
          newf.ratings = newf.ratings.filter(r => r !== value);
        else newf.ratings.push(value);
      }
      return newf;
    });
  };

  const handleSortChange = e => {
    setSortBy(e.target.value);
  };

  const resetFilters = () => {
    setFilters({
      priceMin: 0,
      priceMax: 5000,
      ratings: [],
      categories: [],
    });
  };

  const onSearchInputChange = e => {
    const val = e.target.value;
    setSearchTerm(val);
    // Optionally, update URL
    // debouncedSearch(val, (v) => { setSearchTerm(v); })
  };

  const getPageTitle = () => {
    if (categoryId && subcategoryId) {
      const fmtCat = categoryId
        .split('-')
        .map(w => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ');
      const fmtSub = subcategoryId
        .split('-')
        .map(w => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ');
      return `${fmtSub} in ${fmtCat}`;
    }
    if (categoryId) {
      const fmtCat = categoryId
        .split('-')
        .map(w => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ');
      return fmtCat;
    }
    if (searchTerm) {
      return `Search: "${searchTerm}"`;
    }
    return 'All Products';
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row">
        {/* Filters sidebar */}
        <div className={`w-full md:w-64 bg-white p-4 rounded-lg shadow-md ${showFilters ? 'block' : 'hidden md:block'}`}>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold">Filters</h2>
            <button onClick={resetFilters} className="text-sm text-pink-600 hover:text-pink-700">
              Reset All
            </button>
          </div>

          {/* Price range */}
          <div className="mb-4">
            <h3 className="font-medium mb-2">Price Range</h3>
            <div className="flex items-center justify-between mb-2">
              <span>₹{filters.priceMin}</span>
              <span>₹{filters.priceMax}</span>
            </div>
            <input
              type="range"
              min="0"
              max="5000"
              value={filters.priceMax}
              onChange={e => handleFilterChange('priceMax', parseInt(e.target.value))}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
            />
          </div>

          {/* Rating filter */}
          <div className="mb-4">
            <h3 className="font-medium mb-2">Rating</h3>
            {[4,3,2,1].map(r => (
              <div key={r} className="flex items-center mb-2">
                <input
                  type="checkbox"
                  id={`rating-${r}`}
                  checked={filters.ratings.includes(r)}
                  onChange={() => handleFilterChange('ratings', r)}
                  className="mr-2"
                />
                <label htmlFor={`rating-${r}`} className="flex items-center">
                  {Array.from({ length: 5 }, (_, i) => (
                    <FaStar
                      key={i}
                      className={i + 1 <= r ? 'text-yellow-400' : 'text-gray-300'}
                    />
                  ))}
                  <span className="ml-1">& Up</span>
                </label>
              </div>
            ))}
          </div>

          {/* Category filter */}
          <div mb-4>
            <h3 className="font-medium mb-2">Category</h3>
            {allCategories.map(cat => (
              <div key={cat} className="flex items-center mb-2">
                <input
                  type="checkbox"
                  id={`cat-${cat}`}
                  checked={filters.categories.includes(cat)}
                  onChange={() => handleFilterChange('categories', cat)}
                  className="mr-2"
                />
                <label htmlFor={`cat-${cat}`}>{cat}</label>
              </div>
            ))}
          </div>
        </div>

        {/* Product grid + sort + search */}
        <div className="md:flex-1 md:pl-6">
          <div className="flex justify-between items-center mb-6">
            <div className="flex-1">
              <input
                type="text"
                placeholder="Search products..."
                value={searchTerm}
                onChange={onSearchInputChange}
                className="w-full md:w-2/3 border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-1 focus:ring-pink-500"
              />
            </div>
            <div className="flex items-center space-x-2 ml-4">
              <label htmlFor="sort" className="text-gray-600">Sort by:</label>
              <select
                id="sort"
                value={sortBy}
                onChange={handleSortChange}
                className="border border-gray-300 rounded-md px-2 py-1 focus:outline-none focus:ring-1 focus:ring-pink-500"
              >
                <option value="featured">Featured</option>
                <option value="price-low-high">Price: Low to High</option>
                <option value="price-high-low">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
                <option value="newest">Newest</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <FaSpinner className="animate-spin text-pink-600 text-3xl mb-4" />
              <p className="text-gray-600">Loading products...</p>
            </div>
          ) : products.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {products.map(prod => (
                <ProductCard key={prod.id} product={prod} toggleFavorite={toggleFavorite} />
              ))}
            </div>
          ) : (
            <div className="text-center py-10">
              <p className="text-gray-600">No products found matching your criteria.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductList;
