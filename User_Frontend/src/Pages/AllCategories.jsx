import { useState, useEffect, useRef, useCallback } from 'react';
// import axios from 'axios';
import { Link } from 'react-router-dom';
import { FaHome, FaChevronRight, FaSearch, FaSpinner } from 'react-icons/fa';

export function AllCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [totalCategories, setTotalCategories] = useState(0);
  const LIMIT = 20;
  
  // Fetch categories with pagination and search
  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true);
      
      
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/categories/active`,
        { 
          params: { 
            parent: 'null',
            page,
            limit: LIMIT,
            search: debouncedSearch || undefined
          } 
        }
      );
      
      
      
      // Directly use the categories from the response
      const newCategories = response.data.categories || [];
      
      if (page === 1) {
       
        setCategories(newCategories);
      } else {
       
        setCategories(prev => [...prev, ...newCategories]);
      }
      
      setTotalCategories(response.data.pagination?.total || 0);
      setHasMore(
        response.data.pagination?.page < response.data.pagination?.pages
      );
      setError(null);
    } catch (error) {
      console.error('Error fetching categories:', error);
      setError('Failed to load categories. ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch]);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 500);
    return () => clearTimeout(timer);
  }, [search]);

  // Reset categories when search changes
  useEffect(() => {
    if (page === 1) {
      setCategories([]);
    }
    fetchCategories();
  }, [fetchCategories, page]);

  
  

  // Intersection observer for infinite scroll
  const observer = useRef();
  const lastCategoryElementRef = useCallback(node => {
    if (loading) return;
    if (observer.current) observer.current.disconnect();
    observer.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMore) {
        setPage(prevPage => prevPage + 1);
      }
    });
    if (node) observer.current.observe(node);
  }, [loading, hasMore]);

  // Function to retry loading if there was an error
  const handleRetry = () => {
    setError(null);
    setPage(1);
    setCategories([]);
    fetchCategories();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center text-sm text-gray-500 mb-4 sm:mb-6 overflow-x-auto whitespace-nowrap pb-2 scrollbar-hide">
        <Link to="/" className="hover:text-orange-500 flex-shrink-0">
          <FaHome className="inline mr-1" />
          Home
        </Link>
        <FaChevronRight className="mx-2 flex-shrink-0" />
        <span className="text-gray-800 flex-shrink-0">All Categories</span>
      </nav>

      {/* Header */}
      <div className="mb-6 sm:mb-10">
        <h1 className="text-2xl sm:text-4xl font-bold text-center mb-4 sm:mb-6">All Categories</h1>
        
        {/* Search bar */}
        <div className="max-w-md mx-auto relative">
          <input
            type="text"
            placeholder="Search categories..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full px-4 py-2 sm:py-3 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-orange-500 pl-10 sm:pl-12 shadow-sm"
          />
          <FaSearch className="absolute left-3 sm:left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
        </div>
      </div>

      {/* Categories count */}
      <p className="text-sm text-gray-500 mb-6 sm:mb-8 text-center">
        Showing {categories.length} of {totalCategories} categories
      </p>

      {/* Categories grid */}
      {loading && categories.length === 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 md:gap-8">
          {[...Array(8)].map((_, index) => (
            <div key={index} className="animate-pulse">
              <div className="w-full aspect-square bg-gray-200 rounded-lg"></div>
              <div className="mt-3 h-5 bg-gray-200 rounded w-3/4 mx-auto"></div>
              <div className="mt-2 h-4 bg-gray-200 rounded w-full mx-auto"></div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="text-center py-8 sm:py-12 bg-gray-50 rounded-lg">
          <p className="text-red-500 mb-4 text-base sm:text-lg">{error}</p>
          <button 
            onClick={handleRetry}
            className="px-4 sm:px-6 py-2 sm:py-3 bg-orange-500 text-white rounded-md hover:bg-orange-600 transition-colors shadow-md"
          >
            Try Again
          </button>
        </div>
      ) : categories.length === 0 && !loading ? (
        <div className="text-center py-8 sm:py-12 bg-gray-50 rounded-lg">
          <p className="text-gray-500 text-base sm:text-lg">No categories found</p>
          {search && (
            <button 
              onClick={() => setSearch('')}
              className="mt-4 px-4 sm:px-6 py-2 sm:py-3 bg-orange-500 text-white rounded-md hover:bg-orange-600 transition-colors shadow-md"
            >
              Clear search
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 md:gap-8">
          {categories.map((category, index) => {
            // Add ref to last element for infinite scroll
            const isLastElement = index === categories.length - 1;
            return (
              <Link 
                ref={isLastElement ? lastCategoryElementRef : null}
                to={`/category/${category._id}`} 
                key={category._id}
                className="group"
              >
                <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
                  <div className="aspect-square relative overflow-hidden">
                    <img
                      src={category.image?.url}
                      alt={category.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      loading="lazy"
                      onError={(e) => {
                        e.target.src = '/placeholder-category.png';
                        e.target.onerror = null;
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  </div>
                  <div className="p-3 sm:p-4">
                    <h3 className="text-base sm:text-lg font-semibold text-gray-800 group-hover:text-orange-600 transition-colors duration-300 text-center">
                      {category.name}
                    </h3>
                    {category.description && (
                      <p className="text-xs sm:text-sm text-gray-600 mt-1 sm:mt-2 truncate text-center">
                        {category.description}
                      </p>
                    )}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {/* Loading indicator */}
      {loading && categories.length > 0 && (
        <div className="flex justify-center mt-6 sm:mt-10">
          <FaSpinner className="animate-spin text-orange-500 text-2xl sm:text-3xl" />
        </div>
      )}
    </div>
  );
}
