import Product from '../models/Product.js';
import Category from '../models/Category.js';
import Brand from '../models/Brand.js';

// Get active products and categories for shop
export const getShopData = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 12,
      category,
      brand,
      type,
      minPrice,
      maxPrice,
      sortBy = 'createdAt',
      order = 'desc',
      featured,
      isNew,
      isBestseller
    } = req.query;

    // Build product query - only active products
    const productQuery = { status: 'active' };

    // Apply filters
    if (category) {
      // Get all subcategories of the selected category
      const allCategories = [category];
      const subcategories = await Category.find({ parent: category, status: 'active' });
      allCategories.push(...subcategories.map(cat => cat._id));
      
      productQuery.categories = { $in: allCategories };
    }

    if (brand) {
      productQuery.brand = brand;
    }

    if (type) {
      productQuery.type = type;
    }

    if (minPrice) {
      productQuery.basePrice = { $gte: Number(minPrice) };
    }

    if (maxPrice) {
      productQuery.basePrice = { ...productQuery.basePrice, $lte: Number(maxPrice) };
    }

    if (featured === 'true') {
      productQuery.featured = true;
    }

    if (isNew === 'true') {
      productQuery.isNew = true;
    }

    if (isBestseller === 'true') {
      productQuery.isBestseller = true;
    }

    // Create sort object
    const sort = {};
    sort[sortBy] = order === 'asc' ? 1 : -1;

    // Get active products with pagination
    const products = await Product.find(productQuery)
      .populate('brand', 'name logo')
      .populate('categories', 'name')
      .sort(sort)
      .skip((parseInt(page) - 1) * parseInt(limit))
      .limit(parseInt(limit));

    // Get total count for pagination
    const total = await Product.countDocuments(productQuery);

    // Get active categories
    const categories = await Category.find({ status: 'active' })
      .populate({
        path: 'children',
        match: { status: 'active' },
        select: 'name slug'
      });

    // Get active brands
    const brands = await Brand.find({ status: 'active' })
      .select('name logo');

    // Get product types (distinct values from active products)
    const types = await Product.distinct('type', { status: 'active' });

    // Get price range
    const priceStats = await Product.aggregate([
      { $match: { status: 'active' } },
      {
        $group: {
          _id: null,
          minPrice: { $min: '$basePrice' },
          maxPrice: { $max: '$basePrice' }
        }
      }
    ]);

    const priceRange = priceStats.length > 0 
      ? { min: priceStats[0].minPrice, max: priceStats[0].maxPrice }
      : { min: 0, max: 1000 };

    res.json({
      success: true,
      products,
      total,
      pages: Math.ceil(total / parseInt(limit)),
      page: parseInt(page),
      filters: {
        categories,
        brands,
        types,
        priceRange
      }
    });
  } catch (error) {
    console.error('Error fetching shop data:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching shop data',
      error: error.message
    });
  }
};

// Get featured collections for shop homepage
export const getFeaturedCollections = async (req, res) => {
  try {
    // Get featured categories
    const featuredCategories = await Category.find({ 
      status: 'active',
      featured: true 
    })
    .limit(5)
    .select('name slug image');

    // For each featured category, get some products
    const categoriesWithProducts = await Promise.all(
      featuredCategories.map(async (category) => {
        const products = await Product.find({
          categories: { $in: [category._id] },
          status: 'active'
        })
        .limit(4)
        .select('name slug featuredImage basePrice price salePrice');

        return {
          ...category.toObject(),
          products
        };
      })
    );

    // Get new arrivals (newest active products)
    const newArrivals = await Product.find({ 
      status: 'active',
      isNew: true 
    })
    .sort({ createdAt: -1 })
    .limit(8)
    .populate('brand', 'name')
    .select('name slug featuredImage basePrice price salePrice');

    // Get bestsellers
    const bestsellers = await Product.find({ 
      status: 'active',
      isBestseller: true 
    })
    .limit(8)
    .populate('brand', 'name')
    .select('name slug featuredImage basePrice price salePrice');

    // Get featured products
    const featuredProducts = await Product.find({ 
      status: 'active',
      featured: true 
    })
    .limit(8)
    .populate('brand', 'name')
    .select('name slug featuredImage basePrice price salePrice');

    // Get T-Shirt products
    const tshirtCategory = await Category.findOne({
      name: { $regex: 'tshirt', $options: 'i' },
      status: 'active'
    });

    let tshirtProducts = [];
    if (tshirtCategory) {
      tshirtProducts = await Product.find({
        categories: { $in: [tshirtCategory._id] },
        status: 'active'
      })
      .limit(8)
      .select('name slug featuredImage basePrice price salePrice');
    }

    // Get Shirt products
    const shirtCategory = await Category.findOne({
      name: { $regex: 'shirt', $options: 'i' },
      status: 'active'
    });

    let shirtProducts = [];
    if (shirtCategory) {
      shirtProducts = await Product.find({
        categories: { $in: [shirtCategory._id] },
        status: 'active'
      })
      .limit(8)
      .select('name slug featuredImage basePrice price salePrice');
    }

    // Get Shoes products
    const shoesCategory = await Category.findOne({
      name: { $regex: 'shoes', $options: 'i' },
      status: 'active'
    });

    let shoesProducts = [];
    if (shoesCategory) {
      shoesProducts = await Product.find({
        categories: { $in: [shoesCategory._id] },
        status: 'active'
      })
      .limit(8)
      .select('name slug featuredImage basePrice price salePrice');
    }

    // Get Silver Jewellery products
    const silverJewelleryCategory = await Category.findOne({
      name: { $regex: 'silver', $options: 'i' },
      status: 'active'
    });

    let silverJewelleryProducts = [];
    if (silverJewelleryCategory) {
      silverJewelleryProducts = await Product.find({
        categories: { $in: [silverJewelleryCategory._id] },
        status: 'active'
      })
      .limit(8)
      .select('name slug featuredImage basePrice price salePrice');
    }

    // Get Fashion Jewellery products
    const fashionJewelleryCategory = await Category.findOne({
      name: { $regex: 'fashion', $options: 'i' },
      status: 'active'
    });

    let fashionJewelleryProducts = [];
    if (fashionJewelleryCategory) {
      fashionJewelleryProducts = await Product.find({
        categories: { $in: [fashionJewelleryCategory._id] },
        status: 'active'
      })
      .limit(8)
      .select('name slug featuredImage basePrice price salePrice');
    }

    res.json({
      success: true,
      collections: {
        featuredCategories: categoriesWithProducts,
        newArrivals,
        bestsellers,
        featuredProducts,
        tshirt: {
          name: 'T-Shirts',
          slug: tshirtCategory?.slug || 'tshirt',
          products: tshirtProducts
        },
        shirt: {
          name: 'Shirts',
          slug: shirtCategory?.slug || 'shirt',
          products: shirtProducts
        },
        shoes: {
          name: 'Shoes',
          slug: shoesCategory?.slug || 'shoes',
          products: shoesProducts
        },
        silverJewellery: {
          name: 'Silver Jewellery',
          slug: silverJewelleryCategory?.slug || 'silver-jewellery',
          products: silverJewelleryProducts
        },
        fashionJewellery: {
          name: 'Fashion Jewellery',
          slug: fashionJewelleryCategory?.slug || 'fashion-jewellery',
          products: fashionJewelleryProducts
        }
      }
    });
  } catch (error) {
    console.error('Error fetching featured collections:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching featured collections',
      error: error.message
    });
  }
};
