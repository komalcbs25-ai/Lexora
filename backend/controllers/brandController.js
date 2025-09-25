import Brand from '../models/Brand.js';
import Product from '../models/Product.js';
import { uploadToCloudinary, deleteFromCloudinary } from '../config/cloudinary.js';

export const createBrand = async (req, res) => {

  
  try {
    const { name, description, website, featured } = req.body;

    console.log("req.body is : " , req.body)
    
    // Check if brand already exists
    const existingBrand = await Brand.findOne({ name });
    if (existingBrand) {
      return res.status(400).json({
        success: false,
        message: 'Brand already exists'
      });
    }

    // Upload logo to Cloudinary
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a brand logo'
      });
    }

    const logoData = await uploadToCloudinary(req.file);

    // Create brand
    const brand = await Brand.create({
      name,
      description,
      website,
      featured: featured || false,
      logo: {
        public_id: logoData.public_id,
        url: logoData.url
      },
      createdBy: req.user._id
    });

    res.status(201).json({
      success: true,
      message: 'Brand created successfully',
      brand
    });
  } catch (error) {
    console.error('Error creating brand:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating brand',
      error: error.message
    });
  }
};

export const getBrands = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search = '',
      status,
      featured
    } = req.query;

    const query = {};

    // Add filters
    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }
    if (status) {
      query.status = status;
    }
    if (featured) {
      query.featured = featured === 'true';
    }

    const brands = await Brand.find(query)
      .populate('createdBy', 'fullName email')
      .populate('updatedBy', 'fullName email')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Brand.countDocuments(query);

    res.json({
      success: true,
      brands,
      total,
      pages: Math.ceil(total / limit)
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching brands',
      error: error.message
    });
  }
};

export const updateBrand = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, website, featured, status } = req.body;

    const brand = await Brand.findById(id);
    if (!brand) {
      return res.status(404).json({
        success: false,
        message: 'Brand not found'
      });
    }

    // Handle logo update if new file is uploaded
    if (req.file) {
      // Delete old logo from Cloudinary
      await deleteFromCloudinary(brand.logo.public_id);
      
      // Upload new logo
      const logoData = await uploadToCloudinary(req.file);
      brand.logo = {
        public_id: logoData.public_id,
        url: logoData.url
      };
    }

    // Update other fields
    brand.name = name || brand.name;
    brand.description = description || brand.description;
    brand.website = website || brand.website;
    brand.featured = featured !== undefined ? featured : brand.featured;
    brand.status = status || brand.status;
    brand.updatedBy = req.user._id;

    await brand.save();

    res.json({
      success: true,
      message: 'Brand updated successfully',
      brand
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating brand',
      error: error.message
    });
  }
};

export const deleteBrand = async (req, res) => {
  try {
    const { id } = req.params;

    const brand = await Brand.findById(id);
    if (!brand) {
      return res.status(404).json({
        success: false,
        message: 'Brand not found'
      });
    }

    // Check if brand has products
    const products = await Product.find({ brand: id });
    if (products.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Brand has products and cannot be deleted'
      });
    }

    // Delete logo from Cloudinary
    await deleteFromCloudinary(brand.logo.public_id);

    // Delete brand from database
    await brand.deleteOne();

    res.json({
      success: true,
      message: 'Brand deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting brand',
      error: error.message
    });
  }
};