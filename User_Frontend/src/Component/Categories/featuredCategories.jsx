import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { FaArrowRight } from 'react-icons/fa';
import ProductCard from '../Product/ProductCard';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

// Dummy product to show if category has no products
const dummyProduct = {
  _id: 'dummy1',
  name: 'Sample Product',
  price: 99,
  image: 'https://via.placeholder.com/300',
  description: 'This is a sample product',
};

const FeaturedCategories = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [categories, setCategories] = useState([
    { id: 'fashion', name: 'Fashion', products: [] },
    { id: 'electronics', name: 'Electronics', products: [] },
    { id: 'home-appliances', name: 'Home Appliances', products: [] },
    { id: 'jewellery', name: 'Jewellery', products: [] },
  ]);

  useEffect(() => {
    const fetchCategoryProducts = async () => {
      try {
        setLoading(true);

        const response = await axios.get(`${API_BASE_URL}/shop/featured-collections`);

        if (response.data.success) {
          const { collections } = response.data;

          // Map backend collections into frontend categories, fallback to dummy products
          setCategories([
            {
              id: 'fashion',
              name: 'Fashion',
              products: collections.fashion?.products?.length
                ? collections.fashion.products
                : Array(4).fill(dummyProduct),
            },
            {
              id: 'electronics',
              name: 'Electronics',
              products: collections.electronics?.products?.length
                ? collections.electronics.products
                : Array(4).fill(dummyProduct),
            },
            {
              id: 'home-appliances',
              name: 'Home Appliances',
              products: collections.homeAppliances?.products?.length
                ? collections.homeAppliances.products
                : Array(4).fill(dummyProduct),
            },
            {
              id: 'jewellery',
              name: 'Jewellery',
              products: collections.jewellery?.products?.length
                ? collections.jewellery.products
                : Array(4).fill(dummyProduct),
            },
          ]);
        } else {
          setError('Failed to fetch featured collections');
        }
      } catch (error) {
        console.error('Error fetching featured collections:', error);
        setError('Error loading featured products');
      } finally {
        setLoading(false);
      }
    };

    fetchCategoryProducts();
  }, []);

  if (loading) {
    return (
      <div className="py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200  w-1/4 mb-6"></div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="space-y-4">
                <div className="bg-gray-200  h-48"></div>
                <div className="h-4 bg-gray-200  w-3/4"></div>
                <div className="h-4 bg-gray-200  w-1/2"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-8">
        <div className="text-center text-red-500">{error}</div>
      </div>
    );
  }

  return (
    <div className="py-8 px-6 md:px-12 lg:px-22">
      {categories.map((category) => (
        <div key={category.id} className="mb-12">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-semibold text-blue-600 text-center w-full">
              {category.name}
            </h2>
            <Link
              to={`/products?category=${category.id}`}
              className="text-blue-600 hover:text-blue-700 flex items-center ml-4"
            >
              View All <FaArrowRight className="ml-2" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-10">
            {category.products.slice(0, 4).map((product, idx) => (
              <div key={`${product._id}-${idx}`}>
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default FeaturedCategories;
