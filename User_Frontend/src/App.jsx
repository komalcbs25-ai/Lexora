// src/App.jsx
import React, { Suspense, useEffect, useState, useTransition } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

// Context
import { AuthProvider } from "./context/AuthContext.jsx";

// Layout
import Header from "./Component/Layout/Header.jsx";
import Footer from "./Component/Layout/Footer.jsx";
import LoadingScreen from "./Component/common/LoadingScreen.jsx";
import ProtectedRoute from "./Component/common/ProtectedRoute.jsx";
import CategoryNav from "./Component/Categories/CategoryNav.jsx";

// Lazy-loaded Pages
const Main = React.lazy(() => import("./Component/Layout/main.jsx"));
const Register = React.lazy(() => import("./Component/Auth/Register.jsx"));
const Login = React.lazy(() => import("./Component/Auth/LoginForm.jsx"));
const VerifyOtp = React.lazy(() => import("./Component/Auth/Verifyotp.jsx"));

const SubCategories = React.lazy(() => import("./Component/Categories/featuredCategories.jsx"));
const AllCategories = React.lazy(() => import("./Pages/AllCategories.jsx"));
const ProductList = React.lazy(() => import("./Pages/ProductList.jsx"));
const ProductDetail = React.lazy(() => import("./Pages/ProductDetails.jsx"));


const Profile = React.lazy(() => import("./Pages/UserProfile.jsx"));
const Cart = React.lazy(() => import("./Pages/Cart.jsx"));
const Wishlist = React.lazy(() => import("./Pages/Wishlist.jsx"));
const Home = React.lazy(() => import("./Pages/Home.jsx"));
const Shop = React.lazy(() => import("./Pages/Shop.jsx"));
const Blog = React.lazy(() => import("./Pages/Blog.jsx"));

// ✅ Route change observer with transition
function RouteChangeObserver({ setIsPending }) {
  const location = useLocation();

  useEffect(() => {
    setIsPending(true);
    const timeout = setTimeout(() => setIsPending(false), 500);
    return () => clearTimeout(timeout);
  }, [location]);

  return null;
}

function App() {
  const [isPending, startTransition] = useTransition();
  const [loading, setLoading] = useState(false);

  return (
    <AuthProvider>
      <Router>
        <RouteChangeObserver setIsPending={setLoading} />
        {loading && <LoadingScreen message="Loading page..." />}

        <div className="bg-gray-100 min-h-screen flex flex-col">
          <Header />
           <CategoryNav />
          
          <ToastContainer position="top-right" autoClose={3000} />

          <main className="flex-grow">
            <Suspense fallback={<LoadingScreen message="Loading component..." />}>
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<Main />} />
                <Route path="/register" element={<Register />} />
                <Route path="/login" element={<Login />} />
                <Route path="/verify-otp" element={<VerifyOtp />} />

                {/* Categories */}
                <Route path="/category/:categoryId" element={<SubCategories />} />
                <Route path="/categories" element={<AllCategories />} />

                {/* Products */}
                <Route path="/productlist" element={<ProductList />} />
                <Route path="/product/:id" element={<ProductDetail />} />
                

                {/* Protected Routes */}
                <Route
                  path="/profile"
                  element={
                    <ProtectedRoute>
                      <Profile />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/cart"
                  element={
                    <ProtectedRoute>
                      <Cart />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/wishlist"
                  element={
                    <ProtectedRoute>
                      <Wishlist />
                    </ProtectedRoute>
                  }
                />

                {/* Other Pages */}
                <Route path="/home" element={<Home />} />
                <Route path="/shop" element={<Shop />} />
                <Route path="/blog" element={<Blog />} />

                {/* Fallback */}
                <Route path="*" element={<div className="p-10 text-center">404 Page Not Found</div>} />
              </Routes>
            </Suspense>
          </main>

          <Footer />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
