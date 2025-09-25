
import Category from '../models/Category.js';
import { uploadToCloudinary, deleteFromCloudinary } from '../config/cloudinary.js';
import slugify from 'slugify';
import Product from '../models/Product.js';

// Create a new subcategory
export const createSubCategory = async (req, res) => {
  try {
    const { name, description, parent, featured, metaTitle, metaDescription } = req.body;
    
    // Check if parent category exists
    if (!parent) {
      return res.status(400).json({
        success: false,
        message: 'Parent category is required for subcategories'
      });
    }
    
    const parentCategory = await Category.findById(parent);
    if (!parentCategory) {
      return res.status(404).json({
        success: false,
        message: 'Parent category not found'
      });
    }
    
    // Check if subcategory already exists
    const existingCategory = await Category.findOne({ name, parent });
    if (existingCategory) {
      return res.status(400).json({
        success: false,
        message: 'Subcategory already exists under this parent category'
      });
    }

    // Create slug from name
    const slug = slugify(name, { lower: true });

    // Upload image to Cloudinary
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a subcategory image'
      });
    }

    const imageData = await uploadToCloudinary(req.file);

    // Create subcategory
    const subCategory = await Category.create({
      name,
      description,
      slug,
      parent,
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
      message: 'Subcategory created successfully',
      subCategory
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error creating subcategory',
      error: error.message
    });
  }
};

// Get all subcategories
export const getSubCategories = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search = '',
      status,
      featured,
      parent,
      sortBy = 'createdAt',
      order = 'desc'
    } = req.query;

    const query = {
      // Only return categories that have a parent (subcategories)
      parent: { $ne: null }
    };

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
    if (parent && parent !== 'all') {
      // Filter by specific parent category
      query.parent = parent;
    }

    // Create sort object
    const sort = {};
    sort[sortBy] = order === 'asc' ? 1 : -1;

    const subCategories = await Category.find(query)
      .populate('parent', 'name')
      .populate('children', 'name')
      .populate('createdBy', 'fullName email')
      .populate('updatedBy', 'fullName email')
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Category.countDocuments(query);

    res.json({
      success: true,
      subCategories,
      total,
      pages: Math.ceil(total / limit)
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching subcategories',
      error: error.message
    });
  }
};

// Get a single subcategory by ID
export const getSubCategoryById = async (req, res) => {
  try {
    const { id } = req.params;

    const subCategory = await Category.findById(id)
      .populate('parent', 'name')
      .populate('children', 'name')
      .populate('createdBy', 'fullName email')
      .populate('updatedBy', 'fullName email');

    if (!subCategory) {
      return res.status(404).json({
        success: false,
        message: 'Subcategory not found'
      });
    }

    // Verify it's actually a subcategory
    if (!subCategory.parent) {
      return res.status(400).json({
        success: false,
        message: 'The requested category is not a subcategory'
      });
    }

    res.json({
      success: true,
      subCategory
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching subcategory',
      error: error.message
    });
  }
};

// Update a subcategory
export const updateSubCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, parent, featured, status, metaTitle, metaDescription } = req.body;
    
    // Log the received featured value for debugging
    console.log('Received featured value:', featured, typeof featured);

    const subCategory = await Category.findById(id);
    if (!subCategory) {
      return res.status(404).json({
        success: false,
        message: 'Subcategory not found'
      });
    }

    // Verify it's actually a subcategory
    if (!subCategory.parent) {
      return res.status(400).json({
        success: false,
        message: 'The requested category is not a subcategory'
      });
    }

    // Check if parent category exists if changing parent
    if (parent && parent !== subCategory.parent.toString()) {
      const parentCategory = await Category.findById(parent);
      if (!parentCategory) {
        return res.status(404).json({
          success: false,
          message: 'Parent category not found'
        });
      }
    }

    // Handle image update if new file is uploaded
    if (req.file) {
      // Delete old image from Cloudinary
      await deleteFromCloudinary(subCategory.image.public_id);
      
      // Upload new image
      const imageData = await uploadToCloudinary(req.file);
      subCategory.image = {
        public_id: imageData.public_id,
        url: imageData.url
      };
    }

    // Update slug if name changes
    if (name && name !== subCategory.name) {
      subCategory.slug = slugify(name, { lower: true });
    }

    // Update other fields
    subCategory.name = name || subCategory.name;
    subCategory.description = description || subCategory.description;
    subCategory.parent = parent || subCategory.parent;
    
    // Fix for featured flag - convert string to boolean
    subCategory.featured = featured === 'true' ? true : featured === 'false' ? false : !!featured;
    
    subCategory.status = status || subCategory.status;
    subCategory.metaTitle = metaTitle || subCategory.metaTitle;
    subCategory.metaDescription = metaDescription || subCategory.metaDescription;
    subCategory.updatedBy = req.user._id;

    await subCategory.save();

    res.json({
      success: true,
      message: 'Subcategory updated successfully',
      subCategory
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating subcategory',
      error: error.message
    });
  }
};

// Delete a subcategory
export const deleteSubCategory = async (req, res) => {
  try {
    const { id } = req.params;

    const subCategory = await Category.findById(id);
    if (!subCategory) {
      return res.status(404).json({
        success: false,
        message: 'Subcategory not found'
      });
    }

    // Check if subcategory has products
    const products = await Product.find({ subCategory: id });
    if (products.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Subcategory has products and cannot be deleted'
      });
    }

    // Verify it's actually a subcategory
    if (!subCategory.parent) {
      return res.status(400).json({
        success: false,
        message: 'The requested category is not a subcategory'
      });
    }

    // Check if subcategory has children
    if (subCategory.children && subCategory.children.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete subcategory with child categories. Please delete or reassign child categories first.'
      });
    }

    // Delete image from Cloudinary
    await deleteFromCloudinary(subCategory.image.public_id);

    // Remove this subcategory from parent's children array
    await Category.findByIdAndUpdate(
      subCategory.parent,
      { $pull: { children: subCategory._id } }
    );

    // Delete subcategory from database
    await subCategory.deleteOne();

    res.json({
      success: true,
      message: 'Subcategory deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting subcategory',
      error: error.message
    });
  }
};

