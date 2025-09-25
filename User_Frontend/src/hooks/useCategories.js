import { useState, useEffect } from 'react';

const useCategories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  useEffect(() => {
    // Simulate API call with static data
    const fetchCategories = async () => {
      try {
        setLoading(true);
        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Static categories data
        const staticCategories = [
          {
            id: 1,
            name: 'Home',
            slug: '/',
            subcategories: [
              { name: 'Diffusers', slug: 'diffusers' },
              { name: 'Candles', slug: 'candles' },
              { name: 'Room Sprays', slug: 'room-sprays' },
              { name: 'Reed Diffusers', slug: 'reed-diffusers' }
            ]
          },
          {
            id: 2,
            name: 'Hair',
            slug: 'hair',
            subcategories: [
              { name: 'Hair Oils', slug: 'hair-oils' },
              { name: 'Shampoos', slug: 'shampoos' },
              { name: 'Conditioners', slug: 'conditioners' },
              { name: 'Hair Masks', slug: 'hair-masks' },
              { name: 'Hair Serums', slug: 'hair-serums' }
            ]
          },
          {
            id: 3,
            name: 'Face',
            slug: 'face',
            subcategories: [
              { name: 'Cleansers', slug: 'cleansers' },
              { name: 'Moisturizers', slug: 'moisturizers' },
              { name: 'Face Oils', slug: 'face-oils' },
              { name: 'Face Masks', slug: 'face-masks' },
              { name: 'Serums', slug: 'serums' },
              { name: 'Toners', slug: 'toners' }
            ]
          },
          {
            id: 4,
            name: 'Makeup',
            slug: 'makeup',
            subcategories: [
              { name: 'Lipsticks', slug: 'lipsticks' },
              { name: 'Foundations', slug: 'foundations' },
              { name: 'Eye Makeup', slug: 'eye-makeup' },
              { name: 'Blush', slug: 'blush' },
              { name: 'Makeup Removers', slug: 'makeup-removers' }
            ]
          },
          {
            id: 5,
            name: 'Body',
            slug: 'body',
            subcategories: [
              { name: 'Body Oils', slug: 'body-oils' },
              { name: 'Body Scrubs', slug: 'body-scrubs' },
              { name: 'Body Washes', slug: 'body-washes' },
              { name: 'Body Lotions', slug: 'body-lotions' },
              { name: 'Massage Oils', slug: 'massage-oils' }
            ]
          },
          {
            id: 6,
            name: 'Lotion',
            slug: 'lotion',
            subcategories: [
              { name: 'Hand Lotions', slug: 'hand-lotions' },
              { name: 'Body Lotions', slug: 'body-lotions' },
              { name: 'Face Lotions', slug: 'face-lotions' },
              { name: 'Foot Lotions', slug: 'foot-lotions' }
            ]
          },
          {
            id: 7,
            name: 'Explore',
            slug: 'explore',
            subcategories: [
              { name: 'Aromatherapy', slug: 'aromatherapy' },
              { name: 'Organic', slug: 'organic' },
              { name: 'Vegan', slug: 'vegan' },
              { name: 'Natural', slug: 'natural' }
            ]
          },
          {
            id: 8,
            name: 'New Launch',
            slug: 'new-launch',
            subcategories: [
              { name: 'Latest Products', slug: 'latest-products' },
              { name: 'Coming Soon', slug: 'coming-soon' },
              { name: 'Limited Edition', slug: 'limited-edition' }
            ]
          },
          {
            id: 9,
            name: 'Best Selling',
            slug: 'best-selling',
            subcategories: [
              { name: 'Top Rated', slug: 'top-rated' },
              { name: 'Most Popular', slug: 'most-popular' },
              { name: 'Customer Favorites', slug: 'customer-favorites' }
            ]
          },
          {
            id: 10,
            name: 'Combos',
            slug: 'combos',
            subcategories: [
              { name: 'Skincare Sets', slug: 'skincare-sets' },
              { name: 'Hair Care Sets', slug: 'hair-care-sets' },
              { name: 'Body Care Sets', slug: 'body-care-sets' },
              { name: 'Gift Sets', slug: 'gift-sets' }
            ]
          },
          {
            id: 11,
            name: 'Gift Packs',
            slug: 'gift-packs',
            subcategories: [
              { name: 'Birthday Gifts', slug: 'birthday-gifts' },
              { name: 'Anniversary Gifts', slug: 'anniversary-gifts' },
              { name: 'Holiday Gifts', slug: 'holiday-gifts' },
              { name: 'Corporate Gifts', slug: 'corporate-gifts' }
            ]
          },
          {
            id: 12,
            name: 'All Products',
            slug: 'all-products',
            subcategories: [
              { name: 'Best Sellers', slug: 'best-sellers' },
              { name: 'Featured', slug: 'featured' },
              { name: 'On Sale', slug: 'on-sale' },
              { name: 'Trending', slug: 'trending' }
            ]
          }
        ];
        
        setCategories(staticCategories);
      } catch (err) {
        console.error('Error fetching categories:', err);
        setError('An error occurred while fetching categories');
      } finally {
        setLoading(false);
      }
    };
    
    fetchCategories();
  }, []);
  
  return { categories, loading, error };
};

export default useCategories;
