
import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';

import ConnectDB from './config/db.js';
import authRoutes from "./routes/authRoutes.js";
import userAuthRoutes from "./routes/userAuthRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import brandRoutes from "./routes/brandRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import subCategoryRoutes from "./routes/subCategoryRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import addressRoutes from "./routes/addressRoutes.js";
import couponRoutes from "./routes/couponRoutes.js";
import cartRoutes from "./routes/cartRoutes.js";
import shopRoutes from "./routes/shopRoutes.js";
import wishlistRoutes from "./routes/wishlistRoutes.js"


dotenv.config();
ConnectDB();


const app = express();
const PORT = process.env.PORT || 8001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check route
app.get('/', (req, res) => {
  res.send('Server is Running');
});




app.use('/api/auth', authRoutes); // Admin auth routes
app.use('/api/user-auth', userAuthRoutes); // User-specific auth routes
app.use('/api/users', userRoutes);
app.use('/api/brands', brandRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/subcategories', subCategoryRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/addresses', addressRoutes);
app.use('/api/coupons', couponRoutes);
app.use('/api/carts', cartRoutes);
app.use('/api/shop', shopRoutes);
app.use('/api/wishlist', wishlistRoutes);





app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: 'Something went wrong!' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});


app.get("/api/hello", (req, res) => {
  res.json({ message: "Hello from backend!" });
});

app.listen(8001, () => console.log("Backend running on http://localhost:8001"));







export default app;



// app.use((err, req, res, next) => {
//   console.error(err);
//   const status = err.status || 500;
//   const payload = { message: err.message || "Internal Server Error" };
//   if (err.details) payload.details = err.details;
//   res.status(status).json(payload);
// });


// const PORT = process.env.PORT || 8001;
// app.listen(PORT, () => {
//     console.log(`Server running on port ${PORT}`);
//});
