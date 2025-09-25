import mongoose from 'mongoose';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
// import Brand from '../models/Brand.js';
import { uploadToCloudinary, deleteFromCloudinary } from '../config/cloudinary.js';
import slugify from 'slugify';

// Create a new product
export const createProduct = async (req, res) => {
  try {
    console.log('Request body:', req.body);
    console.log('Request files:', req.files);
    
    // Parse JSON strings back to objects/arrays
    const parsedBody = {};
    for (const key in req.body) {
      try {
        // Try to parse as JSON if it looks like JSON
        if (typeof req.body[key] === 'string' && 
            (req.body[key].startsWith('[') || req.body[key].startsWith('{'))) {
          parsedBody[key] = JSON.parse(req.body[key]);
        } else {
          parsedBody[key] = req.body[key];
        }
      } catch (e) {
        // If parsing fails, use the original value
        console.error(`Error parsing field ${key}:`, e);
        parsedBody[key] = req.body[key];
      }
    }

    console.log('Parsed body:', parsedBody);

    // Destructure the parsed body
    const {
      name,
      description,
      shortDescription,
      baseSku,
      type,
      categories,
      brand,
      basePrice,
      tax,
      specifications,
      ingredients,
      howToUse,
      benefits,
      suitableFor,
      tags,
      metaTitle,
      metaDescription,
      metaKeywords,
      status,
      featured,
      isNew,
      isBestseller,
      variants,
      lowStockThreshold
    } = parsedBody;

    // Validate required fields
    if (!name || !description || !baseSku || !type || !brand || !basePrice ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    // Handle file uploads with proper error checking
    let featuredImageData = null;
    if (req.files && req.files.featuredImage) {
      try {
        featuredImageData = await uploadToCloudinary(req.files.featuredImage[0]);
      } catch (uploadError) {
        console.error('Featured image upload error:', uploadError);
        return res.status(400).json({
          success: false,
          message: 'Error uploading featured image'
        });
      }
    }

    // Handle gallery images
    let galleryData = [];
    if (req.files && req.files.gallery) {
      try {
        const uploadPromises = req.files.gallery.map(file => uploadToCloudinary(file));
        galleryData = await Promise.all(uploadPromises);
      } catch (uploadError) {
        console.error('Gallery upload error:', uploadError);
        return res.status(400).json({
          success: false,
          message: 'Error uploading gallery images'
        });
      }
    }

    // Generate slug from name
    const slug = slugify(name, { lower: true });

    // Create product with proper error handling for MongoDB
    const product = new Product({
      name,
      slug, // Add the slug
      description,
      shortDescription: shortDescription || '',
      baseSku,
      // Use a valid type from the enum values in your schema
      type: type === 'simple' ? 'skincare' : type, // Assuming 'skincare' is a valid type
      categories: Array.isArray(categories) ? categories : [categories],
      brand,
      basePrice: Number(basePrice),
      tax: tax || { type: 'percentage', value: 0 },
      specifications: specifications || [],
      // Fix the ingredients type - convert array to string if needed
      ingredients: Array.isArray(ingredients) ? '' : ingredients || '',
      howToUse: howToUse || '',
      benefits: benefits || [],
      suitableFor: suitableFor || [],
      tags: tags || [],
      meta: {
        title: metaTitle || '',
        description: metaDescription || '',
        keywords: metaKeywords || ''
      },
      status: status || 'draft',
      featured: featured === 'true' || featured === true,
      isNew: isNew === 'true' || isNew === true,
      isBestseller: isBestseller === 'true' || isBestseller === true,
      lowStockThreshold: Number(lowStockThreshold) || 5,
      variants: variants || [],
      createdBy: req.user._id
    });

    // Add featured image if available
    if (featuredImageData) {
      product.featuredImage = {
        public_id: featuredImageData.public_id,
        url: featuredImageData.url
      };
    }

    // Add gallery images if available
    if (galleryData.length > 0) {
      product.gallery = galleryData.map(img => ({
        public_id: img.public_id,
        url: img.url
      }));
    }

    await product.save();

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      product
    });
  } catch (error) {
    console.error('Product creation error details:', error);
    console.error('Error stack:', error.stack);
    res.status(500).json({
      success: false,
      message: 'Error creating product',
      error: error.message
    });
  }
};

// Get all products with filtering, sorting, and pagination
export const getProducts = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search = '',
      status,
      featured,
      isNew,
      isBestseller,
      category,
      brand,
      type,
      minPrice,
      maxPrice,
      inStock,
      sortBy = 'createdAt',
      order = 'desc'
    } = req.query;

    // Build query
    const query = {};

    // Search by name, description, or SKU
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { baseSku: { $regex: search, $options: 'i' } },
        { 'variants.sku': { $regex: search, $options: 'i' } },
        { tags: { $regex: search, $options: 'i' } }
      ];
    }

    // Filter by status
    if (status) {
      query.status = status;
    }

    // Filter by featured, new, bestseller flags
    if (featured === 'true') {
      query.featured = true;
    }
    if (isNew === 'true') {
      query.isNew = true;
    }
    if (isBestseller === 'true') {
      query.isBestseller = true;
    }

    // Filter by category
    if (category) {
      // Get all subcategories of the selected category
      const allCategories = [category];
      const subcategories = await Category.find({ parent: category });
      allCategories.push(...subcategories.map(cat => cat._id));
      
      query.categories = { $in: allCategories };
    }

    // Filter by brand
    if (brand) {
      query.brand = brand;
    }

    // Filter by product type
    if (type) {
      query.type = type;
    }

    // Filter by price range
    if (minPrice || maxPrice) {
      query.$or = query.$or || [];
      
      const priceFilter = {};
      if (minPrice) priceFilter.$gte = parseFloat(minPrice);
      if (maxPrice) priceFilter.$lte = parseFloat(maxPrice);
      
      query.$or.push(
        { basePrice: priceFilter },
        { 'variants.price': priceFilter }
      );
    }

    // Filter by stock availability
    if (inStock === 'true') {
  //  if (!this.variants || this.variants.length === 0){
      query['variants.stock'] = { $gt: 0 };
      query['variants.status'] = 'active';
    } else if (inStock === 'false') {
      query.$or = query.$or || [];
      query.$or.push(
        { 'variants.stock': 0 },
        { 'variants.status': { $ne: 'active' } }
      );
    }

    // Create sort object
    const sort = {};
    
    // Handle special sort cases
    if (sortBy === 'price') {
      // Sort by lowest variant price
      sort['variants.price'] = order === 'asc' ? 1 : -1;
    } else if (sortBy === 'stock') {
      // Sort by total stock across all variants
      sort['variants.stock'] = order === 'asc' ? 1 : -1;
    } else {
      // Default sort
      sort[sortBy] = order === 'asc' ? 1 : -1;
    }

    // Execute query with pagination
    const products = await Product.find(query)
      .populate('brand', 'name logo')
      .populate('categories', 'name')
      .populate('createdBy', 'fullName email')
      .populate('updatedBy', 'fullName email')
      .sort(sort)
      .skip((parseInt(page) - 1) * parseInt(limit))
      .limit(parseInt(limit));

    // Get total count for pagination
    const total = await Product.countDocuments(query);

    res.json({
      success: true,
      products,
      total,
      pages: Math.ceil(total / parseInt(limit)),
      page: parseInt(page),
      limit: parseInt(limit)
    });
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching products',
      error: error.message
    });
  }
};

// Get a single product by ID
export const getProductById = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await Product.findById(id)
      .populate('brand', 'name logo')
      .populate('categories', 'name')
      .populate('createdBy', 'fullName email')
      .populate('updatedBy', 'fullName email');

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // If admin, include cost price in response
    if (req.user && req.user.role === 'admin') {
      await product.populate({
        path: 'variants',
        select: '+costPrice'
      });
    }

    res.json({
      success: true,
      product
    });
  } catch (error) {
    console.error('Error fetching product:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching product',
      error: error.message
    });
  }
};

// Update a product
export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name,
      description,
      shortDescription,
      baseSku,
      type,
      categories,
      brand,
      basePrice,
      tax,
      specifications,
      ingredients,
      howToUse,
      benefits,
      suitableFor,
      tags,
      meta,
      status,
      featured,
      isNew,
      isBestseller,
      shipping,
      variants,
      removedVariants,
      removedImages
    } = req.body;

    // Find the product
    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Parse JSON strings if needed
    const parsedVariants = typeof variants === 'string' ? JSON.parse(variants) : variants;
    const parsedRemovedVariants = typeof removedVariants === 'string' ? JSON.parse(removedVariants) : removedVariants || [];
    const parsedRemovedImages = typeof removedImages === 'string' ? JSON.parse(removedImages) : removedImages || [];
    const parsedCategories = typeof categories === 'string' ? JSON.parse(categories) : categories;
    const parsedSpecifications = typeof specifications === 'string' ? JSON.parse(specifications) : specifications;
    const parsedBenefits = typeof benefits === 'string' ? JSON.parse(benefits) : benefits;
    const parsedSuitableFor = typeof suitableFor === 'string' ? JSON.parse(suitableFor) : suitableFor;
    const parsedTags = typeof tags === 'string' ? JSON.parse(tags) : tags;
    const parsedMeta = typeof meta === 'string' ? JSON.parse(meta) : meta;
    const parsedTax = typeof tax === 'string' ? JSON.parse(tax) : tax;
    const parsedShipping = typeof shipping === 'string' ? JSON.parse(shipping) : shipping;

    // Update slug if name changed
    let slug = product.slug;
    if (name && name !== product.name) {
      slug = slugify(name, { lower: true });
      
      // Check if slug already exists
      const existingProduct = await Product.findOne({ slug, _id: { $ne: id } });
      if (existingProduct) {
        return res.status(400).json({
          success: false,
          message: 'A product with this name already exists'
        });
      }
    }

    // Handle featured image update
    let featuredImage = product.featuredImage;
    if (req.files && req.files.featuredImage) {
      // Delete old featured image
      await deleteFromCloudinary(product.featuredImage.public_id);
      
      // Upload new featured image
      const featuredImageResult = await uploadToCloudinary(req.files.featuredImage[0]);
      featuredImage = {
        public_id: featuredImageResult.public_id,
        url: featuredImageResult.url
      };
    }

    // Handle gallery images
    let gallery = [...product.gallery];
    
    // Remove images that should be deleted
    if (parsedRemovedImages.gallery && parsedRemovedImages.gallery.length > 0) {
      // Delete from Cloudinary
      for (const imageId of parsedRemovedImages.gallery) {
        const image = gallery.find(img => img.public_id === imageId);
        if (image) {
          await deleteFromCloudinary(image.public_id);
        }
      }
      
      // Filter out removed images
      gallery = gallery.filter(img => !parsedRemovedImages.gallery.includes(img.public_id));
    }
    
    // Add new gallery images
    if (req.files && req.files.gallery && req.files.gallery.length > 0) {
      const uploadPromises = req.files.gallery.map(file => uploadToCloudinary(file));
      const galleryResults = await Promise.all(uploadPromises);
      
      gallery = [
        ...gallery,
        ...galleryResults.map(result => ({
          public_id: result.public_id,
          url: result.url
        }))
      ];
    }

    // Handle variants
    let updatedVariants = [...product.variants];
    
    // Remove variants that should be deleted
    if (parsedRemovedVariants.length > 0) {
      // Delete variant images from Cloudinary
      for (const variantSku of parsedRemovedVariants) {
        const variant = updatedVariants.find(v => v.sku === variantSku);
        if (variant) {
          for (const image of variant.images) {
            // Only delete if it's not the featured image or in gallery
            const isShared = 
              image.public_id === featuredImage.public_id || 
              gallery.some(img => img.public_id === image.public_id);
            
            if (!isShared) {
              await deleteFromCloudinary(image.public_id);
            }
          }
        }
      }
      
      // Filter out removed variants
      updatedVariants = updatedVariants.filter(v => !parsedRemovedVariants.includes(v.sku));
    }
    
    // Update existing variants and add new ones
    if (parsedVariants && parsedVariants.length > 0) {
      for (const variant of parsedVariants) {
        // Check if this is a new variant or an update
        const existingVariantIndex = updatedVariants.findIndex(v => v.sku === variant.sku);
        
        if (existingVariantIndex === -1) {
          // This is a new variant
          
          // Check if variant SKU already exists in other products
          const existingVariant = await Product.findOne({ 
            _id: { $ne: id },
            'variants.sku': variant.sku 
          });
          
          if (existingVariant) {
            return res.status(400).json({
              success: false,
              message: `A variant with SKU ${variant.sku} already exists in another product`
            });
          }
          
          // Process variant images if provided
          let variantImages = [];
          if (variant.images && variant.images.length > 0) {
            // Assuming variant.images contains file indices from req.files.variantImages array
            const variantImageFiles = variant.images.map(index => req.files.variantImages[index]);
            const uploadPromises = variantImageFiles.map(file => uploadToCloudinary(file));
            const imageResults = await Promise.all(uploadPromises);
            
            variantImages = imageResults.map((result, idx) => ({
              public_id: result.public_id,
              url: result.url,
              isDefault: idx === 0 // First image is default
            }));
          }
          
          // Add new variant
          updatedVariants.push({
            ...variant,
            images: variantImages.length > 0 ? variantImages : [{
              public_id: featuredImage.public_id,
              url: featuredImage.url,
              isDefault: true
            }]
          });
        } else {
          // This is an update to an existing variant
          const existingVariant = updatedVariants[existingVariantIndex];
          
          // Handle variant image updates
          let variantImages = [...existingVariant.images];
          
          // Remove images that should be deleted
          if (parsedRemovedImages.variants && 
              parsedRemovedImages.variants[variant.sku] && 
              parsedRemovedImages.variants[variant.sku].length > 0) {
            
            for (const imageId of parsedRemovedImages.variants[variant.sku]) {
              const image = variantImages.find(img => img.public_id === imageId);
              if (image) {
                // Only delete if it's not the featured image or in gallery
                const isShared = 
                  image.public_id === featuredImage.public_id || 
                  gallery.some(img => img.public_id === image.public_id);
                
                if (!isShared) {
                  await deleteFromCloudinary(image.public_id);
                }
              }
            }
            
            // Filter out removed images
            variantImages = variantImages.filter(img => 
              !parsedRemovedImages.variants[variant.sku].includes(img.public_id)
            );
          }
          
          // Add new variant images
          if (req.files && req.files.variantImages && variant.newImages && variant.newImages.length > 0) {
            const variantImageFiles = variant.newImages.map(index => req.files.variantImages[index]);
            const uploadPromises = variantImageFiles.map(file => uploadToCloudinary(file));
            const imageResults = await Promise.all(uploadPromises);
            
            variantImages = [
              ...variantImages,
              ...imageResults.map((result, idx) => ({
                public_id: result.public_id,
                url: result.url,
                isDefault: false // Not default by default
              }))
            ];
          }
          
          // Update the variant
          updatedVariants[existingVariantIndex] = {
            ...existingVariant,
            ...variant,
            images: variantImages
          };
        }
      }
    }
    
    // Ensure at least one variant exists
    if (updatedVariants.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Product must have at least one variant'
      });
    }

    // Update the product
    const updatedProduct = await Product.findByIdAndUpdate(
      id,
      {
        name: name || product.name,
        slug,
        description: description || product.description,
        shortDescription: shortDescription || product.shortDescription,
        baseSku: baseSku || product.baseSku,
        type: type || product.type,
        categories: parsedCategories || product.categories,
        brand: brand || product.brand,
        featuredImage,
        gallery,
        variants: updatedVariants,
        basePrice: basePrice ? parseFloat(basePrice) : product.basePrice,
        tax: parsedTax || product.tax,
        specifications: parsedSpecifications || product.specifications,
        ingredients: ingredients || product.ingredients,
        howToUse: howToUse || product.howToUse,
        benefits: parsedBenefits || product.benefits,
        suitableFor: parsedSuitableFor || product.suitableFor,
        tags: parsedTags || product.tags,
        meta: parsedMeta || product.meta,
        status: status || product.status,
        featured: featured !== undefined ? featured === 'true' : product.featured,
        isNew: isNew !== undefined ? isNew === 'true' : product.isNew,
        isBestseller: isBestseller !== undefined ? isBestseller === 'true' : product.isBestseller,
        shipping: parsedShipping || product.shipping,
        updatedBy: req.user._id
      },
      { new: true }
    )
    .populate('brand', 'name logo')
    .populate('categories', 'name')
    .populate('createdBy', 'fullName email')
    .populate('updatedBy', 'fullName email');

    res.json({
      success: true,
      message: 'Product updated successfully',
      product: updatedProduct
    });
  } catch (error) {
    console.error('Error updating product:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating product',
      error: error.message
    });
  }
};

// Delete a product
export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    // Find the product
    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Delete all product images from Cloudinary
    
    // Delete featured image
    await deleteFromCloudinary(product.featuredImage.public_id);
    
    // Delete gallery images
    for (const image of product.gallery) {
      await deleteFromCloudinary(image.public_id);
    }
    
    // Delete variant images (only if they're not shared with featured or gallery)
    const sharedImageIds = [
      product.featuredImage.public_id,
      ...product.gallery.map(img => img.public_id)
    ];
    
    for (const variant of product.variants) {
      for (const image of variant.images) {
        if (!sharedImageIds.includes(image.public_id)) {
          await deleteFromCloudinary(image.public_id);
        }
      }
    }

    // Delete the product
    await Product.findByIdAndDelete(id);

    res.json({
      success: true,
      message: 'Product deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting product:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting product',
      error: error.message
    });
  }
};

// Bulk update product status
export const bulkUpdateProductStatus = async (req, res) => {
  try {
    const { ids, status } = req.body;
    
    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide product IDs'
      });
    }
    
    if (!status || !['active', 'draft', 'archived'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid status'
      });
    }
    
    // Update all products
    const result = await Product.updateMany(
      { _id: { $in: ids } },
      { 
        status,
        updatedBy: req.user._id
      }
    );
    
    res.json({
      success: true,
      message: `${result.modifiedCount} products updated successfully`,
      modifiedCount: result.modifiedCount
    });
  } catch (error) {
    console.error('Error updating products:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating products',
      error: error.message
    });
  }
};

// Get product inventory status
export const getProductInventory = async (req, res) => {
  try {
    // Ensure user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Admin only.'
      });
    }
    
    const {
      page = 1,
      limit = 10,
      search = '',
      lowStock = false,
      outOfStock = false,
      sortBy = 'stock',
      order = 'asc'
    } = req.query;
    
    // Build query
    const query = {};
    
    // Search by name or SKU
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { baseSku: { $regex: search, $options: 'i' } },
        { 'variants.sku': { $regex: search, $options: 'i' } }
      ];
    }
    
    // Filter by stock status
    if (lowStock === 'true') {
      query['variants'] = {
        $elemMatch: {
          stock: { $lte: 10, $gt: 0 }
        }
      };
    }
    
    if (outOfStock === 'true') {
      query['variants'] = {
        $elemMatch: {
          stock: 0
        }
      };
    }
    
    // Create sort object
    const sort = {};
    
    // Handle special sort cases
    if (sortBy === 'stock') {
      sort['variants.stock'] = order === 'asc' ? 1 : -1;
    } else {
      sort[sortBy] = order === 'asc' ? 1 : -1;
    }
    
    // Execute query with pagination
    const products = await Product.find(query)
      .populate('brand', 'name')
      .sort(sort)
      .skip((parseInt(page) - 1) * parseInt(limit))
      .limit(parseInt(limit));
    
    // Get total count for pagination
    const total = await Product.countDocuments(query);
    
    // Calculate inventory statistics
    const allProducts = await Product.find({});
    
    let totalProducts = allProducts.length;
    let totalVariants = 0;
    let totalStock = 0;
    let lowStockCount = 0;
    let outOfStockCount = 0;
    
    allProducts.forEach(product => {
      product.variants.forEach(variant => {
        totalVariants++;
        totalStock += variant.stock;
        
        if (variant.stock === 0) {
          outOfStockCount++;
        } else if (variant.stock <= 10) {
          lowStockCount++;
        }
      });
    });
    
    res.json({
      success: true,
      products,
      total,
      pages: Math.ceil(total / parseInt(limit)),
      page: parseInt(page),
      limit: parseInt(limit),
      inventoryStats: {
        totalProducts,
        totalVariants,
        totalStock,
        lowStockCount,
        outOfStockCount
      }
    });
  } catch (error) {
    console.error('Error fetching inventory:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching inventory',
      error: error.message
    });
  }
};

// Update product inventory (bulk update variant stock)
export const updateProductInventory = async (req, res) => {
  try {
    const { updates } = req.body;
    
    if (!updates || !Array.isArray(updates) || updates.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide inventory updates'
      });
    }
    
    const results = [];
    
    // Process each update
    for (const update of updates) {
      const { productId, variantSku, stock, adjustment } = update;
      
      if (!productId || !variantSku || (stock === undefined && adjustment === undefined)) {
        results.push({
          productId,
          variantSku,
          success: false,
          message: 'Missing required fields'
        });
        continue;
      }
      
      try {
        const product = await Product.findById(productId);
        
        if (!product) {
          results.push({
            productId,
            variantSku,
            success: false,
            message: 'Product not found'
          });
          continue;
        }
        
        const variantIndex = product.variants.findIndex(v => v.sku === variantSku);
        
        if (variantIndex === -1) {
          results.push({
            productId,
            variantSku,
            success: false,
            message: 'Variant not found'
          });
          continue;
        }
        
        // Update stock
        if (stock !== undefined) {
          // Set to specific value
          product.variants[variantIndex].stock = Math.max(0, parseInt(stock));
        } else if (adjustment !== undefined) {
          // Adjust by amount (can be positive or negative)
          const newStock = product.variants[variantIndex].stock + parseInt(adjustment);
          product.variants[variantIndex].stock = Math.max(0, newStock);
        }
        
        // Save the product
        product.updatedBy = req.user._id;
        await product.save();
        
        results.push({
          productId,
          variantSku,
          success: true,
          newStock: product.variants[variantIndex].stock
        });
      } catch (error) {
        results.push({
          productId,
          variantSku,
          success: false,
          message: error.message
        });
      }
    }
    
    res.json({
      success: true,
      results
    });
  } catch (error) {
    console.error('Error updating inventory:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating inventory',
      error: error.message
    });
  }
};

// Export products (for CSV/Excel export)
export const exportProducts = async (req, res) => {
  try {
    // Ensure user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Admin only.'
      });
    }
    
    const { format = 'json', includeVariants = true } = req.query;
    
    // Get all products with necessary fields
    const products = await Product.find({})
      .populate('brand', 'name')
      .populate('categories', 'name')
      .select('+variants.costPrice'); // Include cost price for admin
    
    // Format data for export
    const exportData = products.map(product => {
      const baseProduct = {
        id: product._id,
        name: product.name,
        slug: product.slug,
        baseSku: product.baseSku,
        basePrice: product.basePrice,
        brand: product.brand ? product.brand.name : '',
        categories: product.categories.map(c => c.name).join(', '),
        status: product.status,
        featured: product.featured ? 'Yes' : 'No',
        isNew: product.isNew ? 'Yes' : 'No',
        isBestseller: product.isBestseller ? 'Yes' : 'No',
        createdAt: product.createdAt
      };
      
      if (includeVariants === 'true') {
        // Include all variants as separate rows
        return product.variants.map(variant => ({
          ...baseProduct,
          variantSku: variant.sku,
          size: variant.attributes.size || '',
          color: variant.attributes.color || '',
          finish: variant.attributes.finish || '',
          price: variant.price,
          salePrice: variant.salePrice || '',
          costPrice: variant.costPrice || '',
          stock: variant.stock,
          status: variant.status
        }));
      } else {
        // Just include base product info
        return baseProduct;
      }
    });
    
    // Flatten array if variants are included
    const flattenedData = includeVariants === 'true' 
      ? exportData.flat() 
      : exportData;
    
    // Return data in requested format
    if (format === 'csv') {
      // Convert to CSV and send
      // Implementation depends on CSV library
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=products.csv');
      
      // This is a placeholder - you would use a CSV library here
      res.send('CSV data would be here');
    } else {
      // Return as JSON
      res.json({
        success: true,
        data: flattenedData
      });
    }
  } catch (error) {
    console.error('Error exporting products:', error);
    res.status(500).json({
      success: false,
      message: 'Error exporting products',
      error: error.message
    });
  }
};

// Get product statistics for dashboard
export const getProductStats = async (req, res) => {
  try {
    // Ensure user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Admin only.'
      });
    }
    
    // Get counts by status
    const statusCounts = await Product.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);
    
    // Get counts by type
    const typeCounts = await Product.aggregate([
      {
        $group: {
          _id: '$type',
          count: { $sum: 1 }
        }
      }
    ]);
    
    // Get top categories
    const topCategories = await Product.aggregate([
      { $unwind: '$categories' },
      {
        $group: {
          _id: '$categories',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: 'categories',
          localField: '_id',
          foreignField: '_id',
          as: 'categoryInfo'
        }
      },
      {
        $project: {
          _id: 1,
          count: 1,
          name: { $arrayElemAt: ['$categoryInfo.name', 0] }
        }
      }
    ]);
    
    // Get top brands
    const topBrands = await Product.aggregate([
      {
        $group: {
          _id: '$brand',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: 'brands',
          localField: '_id',
          foreignField: '_id',
          as: 'brandInfo'
        }
      },
      {
        $project: {
          _id: 1,
          count: 1,
          name: { $arrayElemAt: ['$brandInfo.name', 0] }
        }
      }
    ]);
    
    // Get inventory stats
    const products = await Product.find({});
    
    let totalProducts = products.length;
    let totalVariants = 0;
    let totalStock = 0;
    let lowStockCount = 0;
    let outOfStockCount = 0;
    
    products.forEach(product => {
      product.variants.forEach(variant => {
        totalVariants++;
        totalStock += variant.stock;
        
        if (variant.stock === 0) {
          outOfStockCount++;
        } else if (variant.stock <= 10) {
          lowStockCount++;
        }
      });
    });
    
    res.json({
      success: true,
      stats: {
        totalProducts,
        totalVariants,
        totalStock,
        lowStockCount,
        outOfStockCount,
        statusCounts,
        typeCounts,
        topCategories,
        topBrands
      }
    });
  } catch (error) {
    console.error('Error fetching product stats:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching product statistics',
      error: error.message
    });
  }
};

// Get product by ID or slug (public route - no authentication required)
export const getPublicProductById = async (req, res) => {
  try {
    const idOrSlug = req.params.id;
    
    // Check if the parameter is a valid MongoDB ObjectId
    const isValidObjectId = mongoose.Types.ObjectId.isValid(idOrSlug);
    
    // Query by ID or slug based on the parameter format
    let query = {};
    if (isValidObjectId) {
      query = { _id: idOrSlug };
    } else {
      query = { slug: idOrSlug };
    }
    
    const product = await Product.findOne(query)
      .populate('brand', 'name logo')
      .populate('categories', 'name slug')
      .populate('variants');
    
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }
    
    // Don't include sensitive information in public response
    const publicProduct = {
      _id: product._id,
      name: product.name,
      slug: product.slug,
      description: product.description,
      shortDescription: product.shortDescription,
      price: product.price || product.basePrice,
      salePrice: product.salePrice,
      basePrice: product.basePrice,
      featuredImage: product.featuredImage,
      gallery: product.gallery,
      categories: product.categories,
      brand: product.brand,
      variants: product.variants.map(variant => ({
        _id: variant._id,
        name: variant.name,
        sku: variant.sku,
        price: variant.price,
        salePrice: variant.salePrice,
        stock: variant.stock,
        images: variant.images,
        attributes: variant.attributes
      })),
      stock: product.stock,
      rating: product.rating || 0,
      reviewCount: product.reviewCount || 0,
      specifications: product.specifications,
      ingredients: product.ingredients,
      howToUse: product.howToUse,
      benefits: product.benefits,
      suitableFor: product.suitableFor,
      tags: product.tags
    };
    
    res.json({
      success: true,
      product: publicProduct
    });
  } catch (error) {
    console.error('Error fetching public product:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching product details'
    });
  }
};


