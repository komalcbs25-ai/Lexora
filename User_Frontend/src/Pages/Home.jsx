import React from 'react';
import { Link } from 'react-router-dom';
import SliderScreen from '../Component/Slider/SliderScreen';
// import FeaturedCategories from '../components/FeaturedCategories';

const Home = () => {
  return (
    <div>
      {/* Hero Slider */}
      <SliderScreen />
      
      <div className="container mx-auto px-4 py-8">
        {/* Featured categories */}
        <div className="mb-12">
          <h2 className="text-2xl font-semibold mb-6 text-center">Shop by Category</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* You can replace these with actual category components */}
            <div className="bg-white rounded-lg shadow-md p-6 text-center">
              <h3 className="text-xl font-medium mb-2">Essential Oils</h3>
              <p className="text-gray-600 mb-4">Pure, therapeutic-grade essential oils</p>
            </div>
            <div className="bg-white rounded-lg shadow-md p-6 text-center">
              <h3 className="text-xl font-medium mb-2">Carrier Oils</h3>
              <p className="text-gray-600 mb-4">Natural base oils for dilution and massage</p>
            </div>
            <div className="bg-white rounded-lg shadow-md p-6 text-center">
              <h3 className="text-xl font-medium mb-2">Aromatherapy</h3>
              <p className="text-gray-600 mb-4">Diffusers, blends, and wellness accessories</p>
            </div>
          </div>
        </div>
        
        {/* Featured Categories with Products */}
        {/* <FeaturedCategories /> */}
        
        {/* Testimonials */}
        <div className="mb-12">
          <h2 className="text-2xl font-semibold mb-6 text-center">What Our Customers Say</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-lg shadow-md p-6">
              <p className="italic text-gray-600 mb-4">"The quality of these essential oils is exceptional. I've been using them for months and the difference is noticeable."</p>
              <p className="font-medium">- Priya S.</p>
            </div>
            <div className="bg-white rounded-lg shadow-md p-6">
              <p className="italic text-gray-600 mb-4">"Fast shipping and excellent customer service. The aromatherapy kit has transformed my daily wellness routine."</p>
              <p className="font-medium">- Rahul M.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
