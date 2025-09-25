

import Product from '../models/Product.js';
import { uploadToCloudinary, deleteFromCloudinary } from '../config/cloudinary.js';
import slugify from 'slugify';
import Category from '../models/Category.js';

export const createCategory = async (req, res) => {
  try {
    const { name, description, parent, featured, metaTitle, metaDescription } = req.body;
    
    console.log("req.body is : " , req.body)
    
    // Check if category already exists
    const existingCategory = await Category.findOne({ name });
    if (existingCategory) {
      return res.status(400).json({
        success: false,
        message: 'Category already exists'
      });
    }

    // Create slug from name
    const slug = slugify(name, { lower: true });

    // Upload image to Cloudinary
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a category image'
      });
    }

    const imageData = await uploadToCloudinary(req.file);

    // Create category
    const category = await Category.create({
      name,
      description,
      slug,
      parent: parent || null,
      featured: featured || false,
      metaTitle: metaTitle || name,
      metaDescription: metaDescription || description,
      image: {
        public_id: imageData.public_id,
        url: imageData.url
      },
      createdBy: req.user._id
    });

    res.status(201).json({
      success: true,
      message: 'Category created successfully',
      category
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error creating category',
      error: error.message
    });
  }
};

export const getCategories = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search = '',
      status,
      featured,
      parent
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
    if (parent) {
      query.parent = parent === 'null' ? null : parent;
    }

    const categories = await Category.find(query)
      .populate('parent', 'name')
      .populate('children', 'name')
      .populate('createdBy', 'fullName email')
      .populate('updatedBy', 'fullName email')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Category.countDocuments(query);

    res.json({
      success: true,
      categories,
      total,
      pages: Math.ceil(total / limit)
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching categories',
      error: error.message
    });
  }
};

export const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, parent, featured, status, metaTitle, metaDescription } = req.body;

    const category = await Category.findById(id);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    // Handle image update if new file is uploaded
    if (req.file) {
      // Delete old image from Cloudinary
      await deleteFromCloudinary(category.image.public_id);
      
      // Upload new image
      const imageData = await uploadToCloudinary(req.file);
      category.image = {
        public_id: imageData.public_id,
        url: imageData.url
      };
    }

    // Update slug if name changes
    if (name && name !== category.name) {
      category.slug = slugify(name, { lower: true });
    }

    // Update other fields
    category.name = name || category.name;
    category.description = description || category.description;
    category.parent = parent === undefined ? category.parent : (parent || null);
    category.featured = featured !== undefined ? featured : category.featured;
    category.status = status || category.status;
    category.metaTitle = metaTitle || category.metaTitle;
    category.metaDescription = metaDescription || category.metaDescription;
    category.updatedBy = req.user._id;

    await category.save();

    res.json({
      success: true,
      message: 'Category updated successfully',
      category
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating category',
      error: error.message
    });
  }
};

export const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    const category = await Category.findById(id);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    // Check if category has products
    const products = await Product.find({ category: id });
    if (products.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Category has products and cannot be deleted'
      });
    }

    // Check if category has children
    if (category.children && category.children.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete category with subcategories. Please delete or reassign subcategories first.'
      });
    }

    // Delete image from Cloudinary
    await deleteFromCloudinary(category.image.public_id);

    // Remove this category from parent's children array if it has a parent
    if (category.parent) {
      await Category.findByIdAndUpdate(
        category.parent,
        { $pull: { children: category._id } }
      );
    }

    // Delete category from database
    await category.deleteOne();

    res.json({
      success: true,
      message: 'Category deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting category',
      error: error.message
    });
  }
};

export const getCategoryById = async (req, res) => {
  try {
    const { id } = req.params;

    const category = await Category.findById(id)
      .populate('parent', 'name')
      .populate('children', 'name')
      .populate('createdBy', 'fullName email')
      .populate('updatedBy', 'fullName email');

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    res.json({
      success: true,
      category
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching category',
      error: error.message
    });
  }
};

