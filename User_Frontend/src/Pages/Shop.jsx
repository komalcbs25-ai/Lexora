import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import ProductCard from "../Component/Product/ProductCard";
import { FaFilter, FaTimes, FaSort } from "react-icons/fa";
import { useAuth } from "../context/AuthContext";
import Back from "../Component/Back";
// ⚠️ Make sure you define API_BASE_URL in .env or constants file
// const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const Shop = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [filters, setFilters] = useState({
    categories: [],
    brands: [],
    priceRange: { min: 0, max: 10000 },
  });

  const [selectedFilters, setSelectedFilters] = useState({
    category: "",
    brand: "",
    minPrice: "",
    maxPrice: "",
    featured: false,
    isNew: false,
    isBestseller: false,
  });

  const [pagination, setPagination] = useState({
    page: 1,
    limit: 12,
    total: 0,
    pages: 1,
  });

  const [sorting, setSorting] = useState({
    field: "createdAt",
    order: "desc",
  });

  const [showFilters, setShowFilters] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  // Parse URL params on load
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);

    setSelectedFilters({
      category: searchParams.get("category") || "",
      brand: searchParams.get("brand") || "",
      minPrice: searchParams.get("minPrice") || "",
      maxPrice: searchParams.get("maxPrice") || "",
      featured: searchParams.get("featured") === "true",
      isNew: searchParams.get("isNew") === "true",
      isBestseller: searchParams.get("isBestseller") === "true",
    });

    setPagination((prev) => ({
      ...prev,
      page: parseInt(searchParams.get("page") || "1"),
    }));

    setSorting({
      field: searchParams.get("sortBy") || "createdAt",
      order: searchParams.get("order") || "desc",
    });
  }, [location.search]);

  // Fetch products when params change
  useEffect(() => {
    fetchProducts();
  }, [selectedFilters, pagination.page, sorting]);

  const fetchProducts = async () => {
    setLoading(true);
    setError(null);

    try {
      const { page, limit } = pagination;
      const { field, order } = sorting;
      const { category, brand, minPrice, maxPrice, featured, isNew, isBestseller } =
        selectedFilters;

      const response = await axios.get(`${API_BASE_URL}/shop/products`, {
        params: {
          page,
          limit,
          category,
          brand,
          minPrice: minPrice || undefined,
          maxPrice: maxPrice || undefined,
          featured: featured ? "true" : undefined,
          isNew: isNew ? "true" : undefined,
          isBestseller: isBestseller ? "true" : undefined,
          sortBy: field,
          order,
        },
      });

      if (response.data.success) {
        setProducts(response.data.products || []);
        setFilters(
          response.data.filters || {
            categories: [],
            brands: [],
            priceRange: { min: 0, max: 10000 },
          }
        );
        setPagination((prev) => ({
          ...prev,
          total: response.data.total || 0,
          pages: response.data.pages || 1,
        }));
      } else {
        setError(response.data.message || "Failed to fetch products");
      }
    } catch (err) {
      console.error("Error fetching products:", err);
      setError("Failed to connect to server");
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (name, value) => {
    setSelectedFilters((prev) => ({ ...prev, [name]: value }));
    setPagination((prev) => ({ ...prev, page: 1 }));
    updateURL({ ...selectedFilters, [name]: value, page: 1 });
  };

  const handleSortChange = (e) => {
    const [field, order] = e.target.value.split("-");
    setSorting({ field, order });
    updateURL({ sortBy: field, order });
  };

  const handlePageChange = (newPage) => {
    setPagination((prev) => ({ ...prev, page: newPage }));
    updateURL({ page: newPage });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const updateURL = (params) => {
    const searchParams = new URLSearchParams(location.search);

    Object.entries(params).forEach(([key, value]) => {
      if (value === "" || value === false || value === undefined) {
        searchParams.delete(key);
      } else {
        searchParams.set(key, value);
      }
    });

    navigate(
      { pathname: location.pathname, search: searchParams.toString() },
      { replace: true }
    );
  };

  const clearFilters = () => {
    setSelectedFilters({
      category: "",
      brand: "",
      minPrice: "",
      maxPrice: "",
      featured: false,
      isNew: false,
      isBestseller: false,
    });
    setPagination((prev) => ({ ...prev, page: 1 }));
    navigate("/shop");
  };

  if (loading && products.length === 0) {
    return (
      <div className="flex justify-center items-center min-h-[300px]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-pink-500"></div>
      </div>
    );
  }

  return (
    <div>
      <Back />
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-6">Shop All Products</h1>

        {/* Mobile filter toggle */}
        <div className="md:hidden mb-4">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center justify-center w-full py-2 px-4 bg-gray-100 rounded-md"
          >
            {showFilters ? (
              <>
                <FaTimes className="mr-2" /> Hide Filters
              </>
            ) : (
              <>
                <FaFilter className="mr-2" /> Show Filters
              </>
            )}
          </button>
        </div>

        <div className="flex flex-col md:flex-row gap-6">
          {/* Filter sidebar */}
          <div
            className={`w-full md:w-1/4 ${
              showFilters ? "block" : "hidden md:block"
            }`}
          >
            <div className="bg-white p-4 rounded-lg shadow-sm">
              <h2 className="font-medium text-lg mb-4">Filters</h2>

              {/* Categories */}
              <div className="mb-4">
                <h3 className="font-medium mb-2">Categories</h3>
                <select
                  value={selectedFilters.category}
                  onChange={(e) => handleFilterChange("category", e.target.value)}
                  className="w-full border rounded-md p-2"
                >
                  <option value="">All Categories</option>
                  {filters.categories.map((category) => (
                    <option key={category._id} value={category._id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Brands */}
              <div className="mb-4">
                <h3 className="font-medium mb-2">Brands</h3>
                <select
                  value={selectedFilters.brand}
                  onChange={(e) => handleFilterChange("brand", e.target.value)}
                  className="w-full border rounded-md p-2"
                >
                  <option value="">All Brands</option>
                  {filters.brands.map((brand) => (
                    <option key={brand._id} value={brand._id}>
                      {brand.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Price Range */}
              <div className="mb-4">
                <h3 className="font-medium mb-2">Price Range</h3>
                <div className="flex gap-2">
                  <input
                    type="number"
                    placeholder="Min"
                    value={selectedFilters.minPrice}
                    onChange={(e) => handleFilterChange("minPrice", e.target.value)}
                    className="w-1/2 border rounded-md p-2"
                  />
                  <input
                    type="number"
                    placeholder="Max"
                    value={selectedFilters.maxPrice}
                    onChange={(e) => handleFilterChange("maxPrice", e.target.value)}
                    className="w-1/2 border rounded-md p-2"
                  />
                </div>
              </div>

              {/* Product Tags */}
              <div className="mb-4">
                <h3 className="font-medium mb-2">Product Tags</h3>
                <div className="space-y-2">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={selectedFilters.featured}
                      onChange={(e) => handleFilterChange("featured", e.target.checked)}
                      className="mr-2"
                    />
                    Featured
                  </label>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={selectedFilters.isNew}
                      onChange={(e) => handleFilterChange("isNew", e.target.checked)}
                      className="mr-2"
                    />
                    New Arrival
                  </label>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={selectedFilters.isBestseller}
                      onChange={(e) =>
                        handleFilterChange("isBestseller", e.target.checked)
                      }
                      className="mr-2"
                    />
                    Bestseller
                  </label>
                </div>
              </div>

              <button
                onClick={clearFilters}
                className="w-full bg-gray-100 py-2 rounded-md hover:bg-gray-200"
              >
                Clear All Filters
              </button>
            </div>
          </div>

          {/* Product grid */}
          <div className="w-full md:w-3/4">
            {/* Sort and result count */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
              <p className="text-gray-600 mb-2 sm:mb-0">
                Showing {products.length} of {pagination.total} products
              </p>

              <div className="flex items-center">
                <FaSort className="mr-2 text-gray-500" />
                <select
                  value={`${sorting.field}-${sorting.order}`}
                  onChange={handleSortChange}
                  className="border rounded-md px-2 py-1 text-sm"
                >
                  <option value="createdAt-desc">Newest</option>
                  <option value="createdAt-asc">Oldest</option>
                  <option value="basePrice-asc">Price: Low to High</option>
                  <option value="basePrice-desc">Price: High to Low</option>
                  <option value="name-asc">Name: A to Z</option>
                  <option value="name-desc">Name: Z to A</option>
                </select>
              </div>
            </div>

            {/* Active filters */}
            {Object.values(selectedFilters).some(
              (value) => value !== "" && value !== false
            ) && (
              <div className="mb-4 flex flex-wrap gap-2 items-center">
                <span className="text-sm font-medium text-gray-700">
                  Active Filters:
                </span>

                {selectedFilters.category && (
                  <button
                    onClick={() => handleFilterChange("category", "")}
                    className="text-xs bg-pink-100 text-pink-800 px-2 py-1 rounded-full flex items-center"
                  >
                    Category:{" "}
                    {filters.categories.find(
                      (c) => c._id === selectedFilters.category
                    )?.name || "Selected"}
                    <FaTimes className="ml-1" />
                  </button>
                )}

                {selectedFilters.brand && (
                  <button
                    onClick={() => handleFilterChange("brand", "")}
                    className="text-xs bg-pink-100 text-pink-800 px-2 py-1 rounded-full flex items-center"
                  >
                    Brand:{" "}
                    {filters.brands.find((b) => b._id === selectedFilters.brand)
                      ?.name || "Selected"}
                    <FaTimes className="ml-1" />
                  </button>
                )}

                {(selectedFilters.minPrice || selectedFilters.maxPrice) && (
                  <button
                    onClick={() => {
                      handleFilterChange("minPrice", "");
                      handleFilterChange("maxPrice", "");
                    }}
                    className="text-xs bg-pink-100 text-pink-800 px-2 py-1 rounded-full flex items-center"
                  >
                    Price: {selectedFilters.minPrice || "0"} -{" "}
                    {selectedFilters.maxPrice || "Max"}
                    <FaTimes className="ml-1" />
                  </button>
                )}

                {selectedFilters.featured && (
                  <button
                    onClick={() => handleFilterChange("featured", false)}
                    className="text-xs bg-pink-100 text-pink-800 px-2 py-1 rounded-full flex items-center"
                  >
                    Featured
                    <FaTimes className="ml-1" />
                  </button>
                )}

                {selectedFilters.isNew && (
                  <button
                    onClick={() => handleFilterChange("isNew", false)}
                    className="text-xs bg-pink-100 text-pink-800 px-2 py-1 rounded-full flex items-center"
                  >
                    New Arrival
                    <FaTimes className="ml-1" />
                  </button>
                )}

                {selectedFilters.isBestseller && (
                  <button
                    onClick={() => handleFilterChange("isBestseller", false)}
                    className="text-xs bg-pink-100 text-pink-800 px-2 py-1 rounded-full flex items-center"
                  >
                    Bestseller
                    <FaTimes className="ml-1" />
                  </button>
                )}

                <button
                  onClick={clearFilters}
                  className="text-xs bg-gray-200 text-gray-700 px-2 py-1 rounded-full"
                >
                  Clear All
                </button>
              </div>
            )}

            {/* Products grid */}
            {products.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {products.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 px-4 bg-gray-50 rounded-lg">
                <img
                  src="/images/empty-search.svg"
                  alt="No products found"
                  className="w-32 h-32 mb-4 opacity-60"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src =
                      "https://via.placeholder.com/128?text=No+Products";
                  }}
                />
                <h3 className="text-lg font-medium text-gray-700 mb-2">
                  No products found
                </h3>
                <p className="text-gray-500 text-center mb-4">
                  We couldn't find any products matching your criteria.
                </p>
                <button
                  onClick={clearFilters}
                  className="px-4 py-2 bg-pink-600 text-white rounded-md hover:bg-pink-700 transition-colors"
                >
                  Clear Filters
                </button>
              </div>
            )}

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div className="mt-8">
                <Pagination
                  currentPage={pagination.page}
                  totalPages={pagination.pages}
                  onPageChange={handlePageChange}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Shop;
