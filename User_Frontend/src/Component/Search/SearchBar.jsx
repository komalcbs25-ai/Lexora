// import { useState, useEffect, useRef } from 'react';
// import { Link, useNavigate } from 'react-router-dom';
// import axios from 'axios';
// import { API_BASE_URL } from '../../config/config';

// export default function SearchBar({ onClose }) {
//   const navigate = useNavigate();
//   const [searchTerm, setSearchTerm] = useState('');
//   const [searchResults, setSearchResults] = useState([]);
//   const [relatedProducts, setRelatedProducts] = useState([]);
//   const [suggestions, setSuggestions] = useState([]);
//   const [isLoading, setIsLoading] = useState(false);
//   const [error, setError] = useState(null);
//   const [showResults, setShowResults] = useState(false);
//   const [hasExactMatches, setHasExactMatches] = useState(true);
//   const [totalMatches, setTotalMatches] = useState(0);
//   const searchTimeoutRef = useRef(null);
//   const searchContainerRef = useRef(null);
  
  

//   useEffect(() => {
//     const handleClickOutside = (event) => {
//       if (searchContainerRef.current && !searchContainerRef.current.contains(event.target)) {
//         setShowResults(false);
//       }
//     };

//     document.addEventListener('mousedown', handleClickOutside);
//     return () => document.removeEventListener('mousedown', handleClickOutside);
//   }, []);

//   useEffect(() => {
//     const searchProducts = async () => {
//       if (!searchTerm.trim() || searchTerm.trim().length < 2) {
//         setSearchResults([]);
//         setRelatedProducts([]);
//         setSuggestions([]);
//         setError(null);
//         setTotalMatches(0);
//         return;
//       }

//       setIsLoading(true);
//       setError(null);
      

//       try {
//         const response = await axios.get(`${API_BASE_URL}/public/products/search`, {
//           params: { search: searchTerm, limit: 5 }
//         });
       
        
//         setSearchResults(response.data.products || []);
//         setRelatedProducts(response.data.relatedProducts || []);
//         setSuggestions(response.data.suggestions || []);
//         setHasExactMatches(response.data.hasExactMatches);
//         setTotalMatches(response.data.totalMatches || 0);
//         setShowResults(true);
//       } catch (error) {
//         console.error('Search error:', {
//           message: error.message,
//           response: error.response?.data,
//           status: error.response?.status,
//           url: error.config?.url
//         });
//         setSearchResults([]);
//         setRelatedProducts([]);
//         setSuggestions([]);
//         setTotalMatches(0);
//         setError(error.response?.data?.message || 'Error searching products');
//       } finally {
//         setIsLoading(false);
//       }
//     };

//     // Clear previous timeout
//     if (searchTimeoutRef.current) {
//       clearTimeout(searchTimeoutRef.current);
//     }

//     // Set new timeout for debounced search
//     searchTimeoutRef.current = setTimeout(searchProducts, 300);

//     return () => {
//       if (searchTimeoutRef.current) {
//         clearTimeout(searchTimeoutRef.current);
//       }
//     };
//   }, [searchTerm]);

//   const handleProductClick = (productId) => {
//     setShowResults(false);
//     setSearchTerm('');
//     if (onClose) onClose();
//     navigate(`/product/${productId}`, { replace: true });
//   };

//   const handleViewAllClick = () => {
//     setShowResults(false);
//     setSearchTerm('');
//     if (onClose) onClose();
//     navigate(`/products?search=${encodeURIComponent(searchTerm)}`, { replace: true });
//   };

//   const handleSuggestionClick = (suggestion) => {
//     setSearchTerm(suggestion);
//   };

//   const renderProductList = (products, title, showCount = false, isExactMatch = false) => (
//     <div className={`border-b border-gray-100 last:border-b-0 ${isExactMatch ? 'bg-orange-50/30' : ''}`}>
//       {title && (
//         <div className={`px-4 py-2 ${isExactMatch ? 'bg-orange-100/50' : 'bg-gray-50'} flex justify-between items-center`}>
//           <h3 className={`text-sm font-medium ${isExactMatch ? 'text-orange-700' : 'text-gray-700'}`}>
//             {title}
//             {isExactMatch && (
//               <span className="ml-2 px-2 py-0.5 text-xs bg-orange-100 text-orange-700 rounded-full">
//                 Exact Match
//               </span>
//             )}
//           </h3>
//           {showCount && totalMatches > 0 && (
//             <span className={`text-xs ${isExactMatch ? 'text-orange-600' : 'text-gray-500'}`}>
//               {totalMatches} products found
//             </span>
//           )}
//         </div>
//       )}
//       <div className="divide-y divide-gray-100">
//         {products.map((product) => (
//           <button
//             key={product._id}
//             onClick={() => handleProductClick(product._id)}
//             className={`w-full flex items-center p-4 transition-colors duration-150 focus:outline-none ${
//               isExactMatch 
//                 ? 'hover:bg-orange-50 focus:bg-orange-50 active:bg-orange-100' 
//                 : 'hover:bg-gray-50 focus:bg-gray-50 active:bg-gray-100'
//             }`}
//             type="button"
//             aria-label={`View details for ${product.name}`}
//           >
//             <div className="w-20 h-20 flex-shrink-0 bg-gray-100 rounded-md overflow-hidden">
//               {product.image ? (
//                 <img
//                   src={product.image}
//                   alt={product.name}
//                   className="w-full h-full object-cover"
//                   onError={(e) => {
//                     e.target.onerror = null;
//                     e.target.src = 'https://via.placeholder.com/80?text=No+Image';
//                   }}
//                 />
//               ) : (
//                 <div className="w-full h-full flex items-center justify-center bg-gray-100 text-gray-400">
//                   <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
//                   </svg>
//                 </div>
//               )}
//             </div>
//             <div className="ml-4 flex-1 min-w-0 text-left">
//               <h3 className={`text-sm font-medium ${isExactMatch ? 'text-orange-900' : 'text-gray-900'} truncate`}>
//                 {product.name}
//               </h3>
//               <div className="mt-1 flex items-center">
//                 <p className="text-sm font-medium text-orange-600">{product.priceDisplay?.displayPrice}</p>
//                 {product.priceDisplay?.hasDiscount && (
//                   <span className="ml-2 text-xs text-gray-500 line-through">
//                     ₹{product.priceDisplay?.MRP}
//                   </span>
//                 )}
//               </div>
//               <div className="mt-1 flex items-center text-xs text-gray-500">
//                 {product.category && (
//                   <span className="truncate">
//                     {product.category}
//                     {product.brand && ` • ${product.brand}`}
//                   </span>
//                 )}
//               </div>
//               {product.shortDescription && (
//                 <p className="mt-1 text-xs text-gray-500 line-clamp-2">
//                   {product.shortDescription}
//                 </p>
//               )}
//             </div>
//           </button>
//         ))}
//       </div>
//     </div>
//   );

//   return (
//     <div className="relative" ref={searchContainerRef}>
//       <div className="relative">
//         <input
//           type="text"
//           value={searchTerm}
//           onChange={(e) => setSearchTerm(e.target.value)}
//           onFocus={() => setShowResults(true)}
//           placeholder="Search by name, description, tags, or product code..."
//           className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
//         />
//         {isLoading && (
//           <div className="absolute right-3 top-1/2 -translate-y-1/2">
//             <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-orange-500"></div>
//           </div>
//         )}
//       </div>

//       {/* Search Results Dropdown */}
//       {showResults && (searchTerm.trim() || error) && (
//         <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-[80vh] overflow-y-auto">
//           {isLoading ? (
//             <div className="p-4 text-center text-gray-500">Searching...</div>
//           ) : error ? (
//             <div className="p-4 text-center text-gray-500">
//               <div className="flex flex-col items-center justify-center py-4">
//                 <svg className="w-12 h-12 text-gray-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
//                 </svg>
//                 <p className="text-gray-600">{error}</p>
//                 <p className="text-sm text-gray-500 mt-1">Try different keywords</p>
//               </div>
//             </div>
//           ) : (
//             <div>
//               {/* Search Suggestions */}
              

//               {/* Search Results */}
//               {searchResults.length > 0 ? (
//                 <>
//                   {renderProductList(searchResults, "Exact Matches", true, true)}
//                   {relatedProducts.length > 0 && renderProductList(relatedProducts, "More Results", false, false)}
//                 </>
//               ) : relatedProducts.length > 0 ? (
//                 <>
//                   <div className="p-4 text-center text-gray-500 border-b border-gray-100">
//                     <p className="text-gray-600">No exact matches found for "{searchTerm}"</p>
//                     <p className="text-sm text-gray-500 mt-1">Here are some related products:</p>
//                   </div>
//                   {renderProductList(relatedProducts, "Related Products", true, false)}
//                 </>
//               ) : searchTerm.trim().length >= 2 && !isLoading && (
//                 <div className="p-4 text-center text-gray-500">
//                   <div className="flex flex-col items-center justify-center py-4">
//                     <svg className="w-12 h-12 text-gray-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
//                     </svg>
//                     <p className="text-gray-600">No products found for "{searchTerm}"</p>
//                     <p className="text-sm text-gray-500 mt-1">Try different keywords or browse our categories</p>
//                   </div>
//                 </div>
//               )}

//               {/* View All Results Link */}
//               {(searchResults.length > 0 || relatedProducts.length > 0) && (
//                 <div className="p-2 border-t border-gray-100">
//                   <button
//                     onClick={handleViewAllClick}
//                     className="w-full text-center text-sm text-orange-500 hover:text-orange-600 font-medium py-2 focus:outline-none focus:text-orange-600 active:text-orange-700"
//                     type="button"
//                     aria-label="View all search results"
//                   >
//                     View all {totalMatches} results
//                   </button>
//                 </div>
//               )}

// {suggestions.length > 0 && (
//                 <div className="p-2 border-b border-gray-100">
//                   <h3 className="text-xs font-semibold text-gray-500 uppercase mb-2">Suggestions</h3>
//                   <div className="flex flex-wrap gap-2">
//                     {suggestions.map((suggestion, index) => (
//                       <button
//                         key={index}
//                         onClick={() => handleSuggestionClick(suggestion)}
//                         className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-full transition-colors"
//                       >
//                         {suggestion}
//                       </button>
//                     ))}
//                   </div>
//                 </div>
//               )}
//             </div>
//           )}
//         </div>
//       )}
//     </div>
//   );
// } 