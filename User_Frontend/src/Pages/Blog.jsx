import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { FaCalendarAlt, FaUser, FaArrowRight } from "react-icons/fa";

// ⚠️ Replace with your backend API
// const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const Blog = () => {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBlogs();
  }, []);

  const fetchBlogs = async () => {
    try {
      // Example API call
      const response = await axios.get(`${API_BASE_URL}/blogs`);
      if (response.data.success) {
        setBlogs(response.data.blogs);
      } else {
        setBlogs([]);
      }
    } catch (error) {
      console.error("Error fetching blogs:", error);
      // Dummy blogs if API not ready
      setBlogs([
        {
          _id: "1",
          title: "Top 10 Fashion Trends in 2025",
          author: "Admin",
          date: "2025-09-20",
          image: "https://source.unsplash.com/600x400/?fashion,clothes",
          excerpt:
            "Discover the hottest fashion trends in 2025 and how you can style them with your favorite pieces...",
        },
        {
          _id: "2",
          title: "Best Gadgets to Upgrade Your Lifestyle",
          author: "John Doe",
          date: "2025-09-15",
          image: "https://source.unsplash.com/600x400/?gadgets,electronics",
          excerpt:
            "From smartwatches to wireless earbuds, here are the must-have gadgets every shopper should know about...",
        },
        {
          _id: "3",
          title: "Guide: Choosing the Perfect Skincare Products",
          author: "Komal Patil",
          date: "2025-09-10",
          image: "https://source.unsplash.com/600x400/?skincare,beauty",
          excerpt:
            "Confused about skincare? Our ultimate guide helps you choose products that match your skin type...",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[300px]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-pink-500"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold mb-8 text-center">Our Blog</h1>

      {blogs.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {blogs.map((blog) => (
            <div
              key={blog._id}
              className="bg-white shadow-md rounded-lg overflow-hidden hover:shadow-lg transition"
            >
              <img
                src={blog.image}
                alt={blog.title}
                className="w-full h-52 object-cover"
              />
              <div className="p-5">
                <h2 className="text-xl font-semibold mb-2">{blog.title}</h2>
                <div className="flex items-center text-sm text-gray-500 mb-3">
                  <FaUser className="mr-1" /> {blog.author} &nbsp; | &nbsp;
                  <FaCalendarAlt className="mr-1" />{" "}
                  {new Date(blog.date).toDateString()}
                </div>
                <p className="text-gray-600 mb-4">{blog.excerpt}</p>
                <Link
                  to={`/blog/${blog._id}`}
                  className="text-pink-600 font-medium flex items-center hover:underline"
                >
                  Read More <FaArrowRight className="ml-2" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-10">
          <h3 className="text-lg font-medium text-gray-700 mb-2">
            No blog posts available
          </h3>
          <p className="text-gray-500">
            Please check back later for exciting articles.
          </p>
        </div>
      )}
    </div>
  );
};

export default Blog;
