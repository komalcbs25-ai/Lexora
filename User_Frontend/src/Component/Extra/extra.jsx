import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { FaArrowRight } from 'react-icons/fa';
import ProductCard from '../Product/ProductCard';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const FeaturedCategories = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [categories, setCategories] = useState([
    { id: 'tshirt', name: 'T-Shirts', products: [] },
    { id: 'shirt', name: 'Shirts', products: [] },
    { id: 'shoes', name: 'Shoes', products: [] },
    { id: 'silver-jewellery', name: 'Silver Jewellery', products: [] },
    { id: 'fashion-jewellery', name: 'Fashion Jewellery', products: [] }
  ]);

  useEffect(() => {
    const fetchCategoryProducts = async () => {
      try {
        setLoading(true);

        const response = await axios.get(`${API_BASE_URL}/shop/featured-collections`);

        if (response.data.success) {
          const { collections } = response.data;

          // Map backend collections into frontend categories
          setCategories([
            {
              id: 'tshirt',
              name: 'T-Shirts',
              products: collections.tshirts?.products || []
            },
            {
              id: 'shirt',
              name: 'Shirts',
              products: collections.shirts?.products || []
            },
            {
              id: 'shoes',
              name: 'Shoes',
              products: collections.shoes?.products || []
            },
            {
              id: 'silver-jewellery',
              name: 'Silver Jewellery',
              products: collections.silverJewellery?.products || []
            },
            {
              id: 'fashion-jewellery',
              name: 'Fashion Jewellery',
              products: collections.fashionJewellery?.products || []
            }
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
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="space-y-4">
                <div className="bg-gray-200 rounded-lg h-48"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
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
    <div className="py-8">
      {categories.map((category) => (
        <div key={category.id} className="mb-12">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-semibold">{category.name}</h2>
            <Link
              to={`/products?category=${category.id}`}
              className="text-blue-600 hover:text-blue-700 flex items-center"
            >
              View All <FaArrowRight className="ml-2" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {category.products.length > 0 ? (
              category.products.slice(0, 4).map(product => (
                <div key={product._id}>
                  <ProductCard product={product} />
                </div>
              ))
            ) : (
              <div className="col-span-4 text-center py-8 text-gray-500">
                No products available in this category
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default FeaturedCategories;
