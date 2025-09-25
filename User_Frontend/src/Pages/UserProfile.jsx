import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import axios from 'axios';
import { 
  FaUser, FaShoppingBag, FaHeart, FaMapMarkerAlt, 
  FaLock, FaSignOutAlt, FaEdit, FaPlus, FaTimes, FaCheck 
} from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import LogoutConfirmationModal from '../Component/Auth/LogoutConfirmationModal';
import Back from '../Component/Back';

const UserProfile = () => {
  const { section } = useParams();
  const navigate = useNavigate();
  const { user, logout, updateProfile } = useAuth();
  const [activeTab, setActiveTab] = useState(section || 'profile');
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [orders, setOrders] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [changePasswordForm, setChangePasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [profileForm, setProfileForm] = useState({
    fullName: user?.fullName || '',
    email: user?.email || '',
    phoneNumber: user?.phoneNumber || ''
  });
  const [newAddress, setNewAddress] = useState({
    fullName: '',
    phoneNumber: '',
    addressLine1: '',
    addressLine2: '',
    landmark: '',
    city: '',
    state: '',
    pincode: '',
    addressType: 'home',
    isDefault: false
  });
  
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

  useEffect(() => {
    // Set active tab based on URL parameter
    if (section) {
      setActiveTab(section);
    }
    
    // Initialize profile form with user data
    if (user) {
      setProfileForm({
        fullName: user.fullName || '',
        email: user.email || '',
        phoneNumber: user.phoneNumber || ''
      });
    }
  }, [section, user]);

  useEffect(() => {
    // Fetch data based on active tab
    if (activeTab === 'orders') {
      fetchOrders();
    } else if (activeTab === 'addresses') {
      fetchAddresses();
    } else if (activeTab === 'wishlist') {
      fetchWishlist();
    }
  }, [activeTab]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('User_Token');
      
      const response = await axios.get(`${API_BASE_URL}/orders`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      
      if (response.data.success) {
        setOrders(response.data.orders);
      } else {
        toast.error('Failed to fetch orders');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to fetch orders');
    } finally {
      setLoading(false);
    }
  };

  const fetchAddresses = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('User_Token');
      
      const response = await axios.get(`${API_BASE_URL}/addresses`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      
      if (response.data.success) {
        setAddresses(response.data.addresses);
      } else {
        toast.error('Failed to fetch addresses');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to fetch addresses');
    } finally {
      setLoading(false);
    }
  };

  const fetchWishlist = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('User_Token');
      
      const response = await axios.get(`${API_BASE_URL}/wishlist`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      
      if (response.data.success) {
        // Update this line to correctly access the items array
        setWishlist(response.data.items || []);
      } else {
        toast.error('Failed to fetch wishlist');
        setWishlist([]); // Set empty array as fallback
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to fetch wishlist');
      console.error('Wishlist fetch error:', error);
      setWishlist([]); // Ensure we have at least an empty array
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    navigate(`/profile/${tab}`);
  };

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setProfileForm({
      ...profileForm,
      [name]: value
    });
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      
      const response = await updateProfile(profileForm);
      
      if (response.success) {
        setIsEditing(false);
        toast.success('Profile updated successfully');
      } else {
        toast.error(response.message || 'Failed to update profile');
      }
    } catch (error) {
      toast.error('An error occurred while updating profile');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setChangePasswordForm({
      ...changePasswordForm,
      [name]: value
    });
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    
    if (changePasswordForm.newPassword !== changePasswordForm.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    
    try {
      setLoading(true);
      const token = localStorage.getItem('User_Token');
      
      const response = await axios.post(
        `${API_BASE_URL}/auth/change-password`,
        {
          currentPassword: changePasswordForm.currentPassword,
          newPassword: changePasswordForm.newPassword
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );
      
      if (response.data.success) {
        toast.success('Password changed successfully');
        setChangePasswordForm({
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        });
      } else {
        toast.error('Failed to change password');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  const handleNewAddressChange = (e) => {
    const { name, value, type, checked } = e.target;
    setNewAddress({
      ...newAddress,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleAddressSubmit = async (e) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      const token = localStorage.getItem('User_Token');
      
      const response = await axios.post(
        `${API_BASE_URL}/addresses`,
        newAddress,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );
      
      if (response.data.success) {
        toast.success('Address added successfully');
        setAddresses([...addresses, response.data.address]);
        setShowAddressForm(false);
        setNewAddress({
          fullName: '',
          phoneNumber: '',
          addressLine1: '',
          addressLine2: '',
          landmark: '',
          city: '',
          state: '',
          pincode: '',
          addressType: 'home',
          isDefault: false
        });
      } else {
        toast.error('Failed to add address');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add address');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAddress = async (addressId) => {
    try {
      setLoading(true);
      const token = localStorage.getItem('User_Token');
      
      const response = await axios.delete(
        `${API_BASE_URL}/addresses/${addressId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );
      
      if (response.data.success) {
        toast.success('Address deleted successfully');
        setAddresses(addresses.filter(address => address._id !== addressId));
      } else {
        toast.error('Failed to delete address');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete address');
    } finally {
      setLoading(false);
    }
  };

  const handleSetDefaultAddress = async (addressId) => {
    try {
      setLoading(true);
      const token = localStorage.getItem('User_Token');
      
      const response = await axios.patch(
        `${API_BASE_URL}/addresses/${addressId}/default`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );
      
      if (response.data.success) {
        toast.success('Default address updated');
        
        // Update addresses list to reflect the new default
        setAddresses(addresses.map(address => ({
          ...address,
          isDefault: address._id === addressId
        })));
      } else {
        toast.error('Failed to update default address');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update default address');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveFromWishlist = async (productId) => {
    try {
      setLoading(true);
      const token = localStorage.getItem('User_Token');
      
      const response = await axios.delete(
        `${API_BASE_URL}/wishlist/item/${productId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );
      
      if (response.data.success) {
        toast.success('Product removed from wishlist');
        // Update the wishlist state by filtering out the removed item
        setWishlist(wishlist.filter(item => item.product._id !== productId));
      } else {
        toast.error('Failed to remove product from wishlist');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to remove product from wishlist');
      console.error('Remove from wishlist error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setShowLogoutModal(true);
  };

  const confirmLogout = () => {
    logout();
    navigate('/');
    setShowLogoutModal(false);
  };

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-pink-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Back />
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row gap-6">
          {/* Sidebar */}
          <div className="md:w-1/4">
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="text-center mb-6">
                <div className="inline-block h-24 w-24 rounded-full bg-gray-200 flex items-center justify-center text-gray-600 text-3xl mb-3">
                  {user?.fullName?.charAt(0) || <FaUser />}
                </div>
                <h2 className="text-xl font-semibold">{user?.fullName}</h2>
                <p className="text-gray-500 text-sm">{user?.email}</p>
              </div>
              
              <nav className="space-y-2">
                <button
                  onClick={() => handleTabChange('profile')}
                  className={`flex items-center w-full px-4 py-2 rounded-md text-left ${
                    activeTab === 'profile'
                      ? 'bg-pink-50 text-pink-600'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <FaUser className="mr-3" />
                  <span>My Profile</span>
                </button>
                
                <button
                  onClick={() => handleTabChange('orders')}
                  className={`flex items-center w-full px-4 py-2 rounded-md text-left ${
                    activeTab === 'orders'
                      ? 'bg-pink-50 text-pink-600'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <FaShoppingBag className="mr-3" />
                  <span>My Orders</span>
                </button>
                
                <button
                  onClick={() => handleTabChange('wishlist')}
                  className={`flex items-center w-full px-4 py-2 rounded-md text-left ${
                    activeTab === 'wishlist'
                      ? 'bg-pink-50 text-pink-600'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <FaHeart className="mr-3" />
                  <span>My Wishlist</span>
                </button>
                
                <button
                  onClick={() => handleTabChange('addresses')}
                  className={`flex items-center w-full px-4 py-2 rounded-md text-left ${
                    activeTab === 'addresses'
                      ? 'bg-pink-50 text-pink-600'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <FaMapMarkerAlt className="mr-3" />
                  <span>My Addresses</span>
                </button>
                
                <button
                  onClick={() => handleTabChange('password')}
                  className={`flex items-center w-full px-4 py-2 rounded-md text-left ${
                    activeTab === 'password'
                      ? 'bg-pink-50 text-pink-600'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <FaLock className="mr-3" />
                  <span>Change Password</span>
                </button>
                
                <button
                  onClick={handleLogout}
                  className="flex items-center w-full px-4 py-2 rounded-md text-left text-gray-700 hover:bg-gray-50"
                >
                  <FaSignOutAlt className="mr-3" />
                  <span>Logout</span>
                </button>
              </nav>
            </div>
          </div>
          
          {/* Main content */}
          <div className="md:w-3/4">
            {/* Profile Tab */}
            {activeTab === 'profile' && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-semibold">My Profile</h2>
                  <button
                    onClick={() => setIsEditing(!isEditing)}
                    className="flex items-center text-pink-600 hover:text-pink-700"
                  >
                    {isEditing ? (
                      <>
                        <FaTimes className="mr-1" /> Cancel
                      </>
                    ) : (
                      <>
                        <FaEdit className="mr-1" /> Edit Profile
                      </>
                    )}
                  </button>
                </div>
                
                {isEditing ? (
                  <form onSubmit={handleProfileSubmit}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                      <div>
                        <label className="block text-gray-700 text-sm font-medium mb-2">
                          Full Name
                        </label>
                        <input
                          type="text"
                          name="fullName"
                          value={profileForm.fullName}
                          onChange={handleProfileChange}
                          className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-pink-500"
                          required
                        />
                      </div>
                      
                      <div>
                        <label className="block text-gray-700 text-sm font-medium mb-2">
                          Email Address
                        </label>
                        <input
                          type="email"
                          name="email"
                          value={profileForm.email}
                          onChange={handleProfileChange}
                          className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-pink-500"
                          required
                        />
                        <p className="text-xs text-gray-500 mt-1">
                          Note: Changing email will require verification
                        </p>
                      </div>
                      
                      <div>
                        <label className="block text-gray-700 text-sm font-medium mb-2">
                          Phone Number
                        </label>
                        <input
                          type="tel"
                          name="phoneNumber"
                          value={profileForm.phoneNumber}
                          onChange={handleProfileChange}
                          className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-pink-500"
                          required
                        />
                      </div>
                    </div>
                    
                    <button
                      type="submit"
                      className="bg-pink-600 text-white py-2 px-4 rounded-md font-medium hover:bg-pink-700 transition-colors"
                      disabled={loading}
                    >
                      {loading ? 'Saving...' : 'Save Changes'}
                    </button>
                  </form>
                ) : (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <h3 className="text-sm font-medium text-gray-500">Full Name</h3>
                        <p className="mt-1">{user.fullName}</p>
                      </div>
                      
                      <div>
                        <h3 className="text-sm font-medium text-gray-500">Email Address</h3>
                        <div className="flex items-center mt-1">
                          <p className="mr-2">{user.email}</p>
                          {user.isEmailVerified ? (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                              <FaCheck className="mr-1" /> Verified
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-yellow-100 text-yellow-800">
                              Not Verified
                            </span>
                          )}
                        </div>
                      </div>
                      
                      <div>
                        <h3 className="text-sm font-medium text-gray-500">Phone Number</h3>
                        <div className="flex items-center mt-1">
                          <p className="mr-2">{user.phoneNumber}</p>
                          {user.isPhoneVerified ? (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                              <FaCheck className="mr-1" /> Verified
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-yellow-100 text-yellow-800">
                              Not Verified
                            </span>
                          )}
                        </div>
                      </div>
                      
                      <div>
                        <h3 className="text-sm font-medium text-gray-500">Member Since</h3>
                        <p className="mt-1">{new Date(user.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
            
            {/* Orders Tab */}
            {activeTab === 'orders' && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-semibold mb-6">My Orders</h2>
                
                {loading ? (
                  <div className="flex justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-pink-600"></div>
                  </div>
                ) : orders.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-gray-500 mb-4">You haven't placed any orders yet.</p>
                    <Link
                      to="/products"
                      className="inline-block bg-pink-600 text-white py-2 px-4 rounded-md font-medium hover:bg-pink-700 transition-colors"
                    >
                      Start Shopping
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {orders.map((order) => (
                      <div key={order._id} className="border rounded-lg overflow-hidden">
                        <div className="bg-gray-50 px-4 py-3 flex flex-col sm:flex-row justify-between items-start sm:items-center">
                          <div>
                            <p className="font-medium">Order #{order.orderNumber}</p>
                            <p className="text-sm text-gray-500">
                              Placed on {new Date(order.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="mt-2 sm:mt-0 flex items-center">
                            <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium 
                              ${order.status === 'delivered' ? 'bg-green-100 text-green-800' : 
                                order.status === 'cancelled' ? 'bg-red-100 text-red-800' : 
                                'bg-yellow-100 text-yellow-800'}`}
                            >
                              {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                            </span>
                            <Link
                              to={`/orders/${order.orderNumber}`}
                              className="ml-4 text-pink-600 hover:text-pink-700 text-sm font-medium"
                            >
                              View Details
                            </Link>
                          </div>
                        </div>
                        
                        <div className="p-4">
                          <div className="space-y-4">
                            {order.items.slice(0, 2).map((item) => (
                              <div key={item._id} className="flex items-start">
                                <img
                                  src={item.product.images[0]}
                                  alt={item.product.name}
                                  className="w-16 h-16 object-cover rounded-md mr-3"
                                />
                                <div className="flex-1">
                                  <h4 className="font-medium">{item.product.name}</h4>
                                  <p className="text-gray-600 text-sm">
                                    {item.variant.name && `${item.variant.name} - `}
                                    Qty: {item.quantity}
                                  </p>
                                </div>
                                <div className="text-right">
                                  <p className="font-medium">₹{item.price}</p>
                                </div>
                              </div>
                            ))}
                            
                            {order.items.length > 2 && (
                              <p className="text-sm text-gray-500">
                                + {order.items.length - 2} more items
                              </p>
                            )}
                          </div>
                          
                          <div className="mt-4 pt-4 border-t flex justify-between items-center">
                            <div>
                              <p className="font-medium">Total: ₹{order.total.toFixed(2)}</p>
                              <p className="text-sm text-gray-500">
                                {order.paymentMethod === 'cod' ? 'Cash on Delivery' : 
                                 order.paymentMethod === 'card' ? 'Paid by Card' : 
                                 order.paymentMethod === 'upi' ? 'Paid by UPI' : 
                                 'Payment: ' + order.paymentMethod}
                              </p>
                            </div>
                            
                            {order.status === 'delivered' && (
                              <Link
                                to={`/review/${order._id}`}
                                className="bg-pink-600 text-white py-1 px-3 rounded-md text-sm font-medium hover:bg-pink-700 transition-colors"
                              >
                                Write Review
                              </Link>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
            
            {/* Addresses Tab */}
            {activeTab === 'addresses' && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-semibold">My Addresses</h2>
                  <button
                    onClick={() => setShowAddressForm(!showAddressForm)}
                    className="flex items-center text-pink-600 hover:text-pink-700"
                  >
                    {showAddressForm ? (
                      <>
                        <FaTimes className="mr-1" /> Cancel
                      </>
                    ) : (
                      <>
                        <FaPlus className="mr-1" /> Add New Address
                      </>
                    )}
                  </button>
                </div>
                
                {showAddressForm && (
                  <div className="mb-8 border-b pb-8">
                    <h3 className="font-medium mb-4">Add New Address</h3>
                    
                    <form onSubmit={handleAddressSubmit}>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                          <label className="block text-gray-700 text-sm font-medium mb-2">
                            Full Name
                          </label>
                          <input
                            type="text"
                            name="fullName"
                            value={newAddress.fullName}
                            onChange={handleNewAddressChange}
                            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-pink-500"
                            required
                          />
                        </div>
                        
                        <div>
                          <label className="block text-gray-700 text-sm font-medium mb-2">
                            Phone Number
                          </label>
                          <input
                            type="tel"
                            name="phoneNumber"
                            value={newAddress.phoneNumber}
                            onChange={handleNewAddressChange}
                            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-pink-500"
                            required
                          />
                        </div>
                        
                        <div className="md:col-span-2">
                          <label className="block text-gray-700 text-sm font-medium mb-2">
                            Address Line 1
                          </label>
                          <input
                            type="text"
                            name="addressLine1"
                            value={newAddress.addressLine1}
                            onChange={handleNewAddressChange}
                            placeholder="House No., Building Name, Street"
                            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-pink-500"
                            required
                          />
                        </div>
                        
                        <div className="md:col-span-2">
                          <label className="block text-gray-700 text-sm font-medium mb-2">
                            Address Line 2
                          </label>
                          <input
                            type="text"
                            name="addressLine2"
                            value={newAddress.addressLine2}
                            onChange={handleNewAddressChange}
                            placeholder="Area, Colony (Optional)"
                            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-pink-500"
                          />
                        </div>
                        
                        <div>
                          <label className="block text-gray-700 text-sm font-medium mb-2">
                            Landmark
                          </label>
                          <input
                            type="text"
                            name="landmark"
                            value={newAddress.landmark}
                            onChange={handleNewAddressChange}
                            placeholder="Nearby landmark (Optional)"
                            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-pink-500"
                          />
                        </div>
                        
                        <div>
                          <label className="block text-gray-700 text-sm font-medium mb-2">
                            City
                          </label>
                          <input
                            type="text"
                            name="city"
                            value={newAddress.city}
                            onChange={handleNewAddressChange}
                            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-pink-500"
                            required
                          />
                        </div>
                        
                        <div>
                          <label className="block text-gray-700 text-sm font-medium mb-2">
                            State
                          </label>
                          <input
                            type="text"
                            name="state"
                            value={newAddress.state}
                            onChange={handleNewAddressChange}
                            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-pink-500"
                            required
                          />
                        </div>
                        
                        <div>
                          <label className="block text-gray-700 text-sm font-medium mb-2">
                            Pincode
                          </label>
                          <input
                            type="text"
                            name="pincode"
                            value={newAddress.pincode}
                            onChange={handleNewAddressChange}
                            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-pink-500"
                            required
                          />
                        </div>
                        
                        <div>
                          <label className="block text-gray-700 text-sm font-medium mb-2">
                            Address Type
                          </label>
                          <select
                            name="addressType"
                            value={newAddress.addressType}
                            onChange={handleNewAddressChange}
                            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-pink-500"
                          >
                            <option value="home">Home</option>
                            <option value="work">Work</option>
                            <option value="other">Other</option>
                          </select>
                        </div>
                        
                        <div className="md:col-span-2">
                          <label className="flex items-center">
                            <input
                              type="checkbox"
                              name="isDefault"
                              checked={newAddress.isDefault}
                              onChange={handleNewAddressChange}
                              className="h-4 w-4 text-pink-600 focus:ring-pink-500 border-gray-300 rounded"
                            />
                            <span className="ml-2 text-sm text-gray-700">
                              Set as default address
                            </span>
                          </label>
                        </div>
                      </div>
                      
                      <button
                        type="submit"
                        className="bg-pink-600 text-white py-2 px-4 rounded-md font-medium hover:bg-pink-700 transition-colors"
                        disabled={loading}
                      >
                        {loading ? 'Saving...' : 'Save Address'}
                      </button>
                    </form>
                  </div>
                )}
                
                {loading && !showAddressForm ? (
                  <div className="flex justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-pink-600"></div>
                  </div>
                ) : addresses.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-gray-500 mb-4">You haven't added any addresses yet.</p>
                    <button
                      onClick={() => setShowAddressForm(true)}
                      className="inline-block bg-pink-600 text-white py-2 px-4 rounded-md font-medium hover:bg-pink-700 transition-colors"
                    >
                      Add New Address
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {addresses.map((address) => (
                      <div 
                        key={address._id} 
                        className={`border rounded-lg p-4 relative ${
                          address.isDefault ? 'border-pink-500 bg-pink-50' : ''
                        }`}
                      >
                        {address.isDefault && (
                          <span className="absolute top-2 right-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-pink-100 text-pink-800">
                            Default
                          </span>
                        )}
                        
                        <div className="mb-2">
                          <span className="inline-block px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800 capitalize">
                            {address.addressType}
                          </span>
                        </div>
                        
                        <h3 className="font-medium">{address.fullName}</h3>
                        <p className="text-gray-600 text-sm mt-1">
                          {address.addressLine1}, 
                          {address.addressLine2 && ` ${address.addressLine2},`}
                          {address.landmark && ` ${address.landmark},`}
                          <br />
                          {address.city}, {address.state}, {address.pincode}
                        </p>
                        <p className="text-gray-600 text-sm mt-1">
                          Phone: {address.phoneNumber}
                        </p>
                        
                        <div className="mt-4 pt-3 border-t flex justify-between">
                          {!address.isDefault && (
                            <button
                              onClick={() => handleSetDefaultAddress(address._id)}
                              className="text-pink-600 text-sm font-medium hover:text-pink-700"
                            >
                              Set as Default
                            </button>
                          )}
                          
                          <button
                            onClick={() => handleDeleteAddress(address._id)}
                            className="text-red-600 text-sm font-medium hover:text-red-700"
                            disabled={loading}
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
            
            {/* Wishlist Tab */}
            {activeTab === 'wishlist' && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-semibold mb-6">My Wishlist</h2>
                
                {loading ? (
                  <div className="flex justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-pink-600"></div>
                  </div>
                ) : wishlist.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-gray-500 mb-4">Your wishlist is empty.</p>
                    <Link
                      to="/products"
                      className="inline-block bg-pink-600 text-white py-2 px-4 rounded-md font-medium hover:bg-pink-700 transition-colors"
                    >
                      Explore Products
                    </Link>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {wishlist.map((item) => (
                      <div key={item._id} className="border rounded-lg overflow-hidden">
                        <Link to={`/products/${item.product._id}`}>
                          <img
                            src={item.product.images[0]}
                            alt={item.product.name}
                            className="w-full h-48 object-cover"
                          />
                        </Link>
                        
                        <div className="p-4">
                          <Link to={`/products/${item.product._id}`}>
                            <h3 className="font-medium mb-1 hover:text-pink-600">
                              {item.product.name}
                            </h3>
                          </Link>
                          
                          <p className="text-pink-600 font-medium mb-2">
                            ₹{item.product.price.toFixed(2)}
                          </p>
                          
                          <div className="flex justify-between items-center mt-3">
                            <Link
                              to={`/products/${item.product._id}`}
                              className="bg-pink-600 text-white py-1 px-3 rounded-md text-sm font-medium hover:bg-pink-700 transition-colors"
                            >
                              View Details
                            </Link>
                            
                            <button
                              onClick={() => handleRemoveFromWishlist(item.product._id)}
                              className="text-gray-500 hover:text-red-600"
                              disabled={loading}
                            >
                              <FaTimes />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
            
            {/* Change Password Tab */}
            {activeTab === 'password' && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-semibold mb-6">Change Password</h2>
                
                <form onSubmit={handlePasswordSubmit}>
                  <div className="space-y-4 max-w-md">
                    <div>
                      <label className="block text-gray-700 text-sm font-medium mb-2">
                        Current Password
                      </label>
                      <input
                        type="password"
                        name="currentPassword"
                        value={changePasswordForm.currentPassword}
                        onChange={handlePasswordChange}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-pink-500"
                        required
                      />
                    </div>
                    
                    <div>
                      <label className="block text-gray-700 text-sm font-medium mb-2">
                        New Password
                      </label>
                      <input
                        type="password"
                        name="newPassword"
                        value={changePasswordForm.newPassword}
                        onChange={handlePasswordChange}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-pink-500"
                        required
                      />
                    </div>
                    
                    <div>
                      <label className="block text-gray-700 text-sm font-medium mb-2">
                        Confirm New Password
                      </label>
                      <input
                        type="password"
                        name="confirmPassword"
                        value={changePasswordForm.confirmPassword}
                        onChange={handlePasswordChange}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-pink-500"
                        required
                      />
                    </div>
                    
                    <button
                      type="submit"
                      className="bg-pink-600 text-white py-2 px-4 rounded-md font-medium hover:bg-pink-700 transition-colors"
                      disabled={loading}
                    >
                      {loading ? 'Changing...' : 'Change Password'}
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>

        {/* Logout confirmation modal */}
        <LogoutConfirmationModal
          isOpen={showLogoutModal}
          onClose={() => setShowLogoutModal(false)}
          onConfirm={confirmLogout}
          fullName={user?.fullName || 'User'}
        />
      </div>
    </div>
  );
};

export default UserProfile;
