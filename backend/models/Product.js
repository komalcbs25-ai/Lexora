import mongoose from 'mongoose';

// Variant Schema (for size, color, etc.)
const variantSchema = new mongoose.Schema({
  attributes: {
    size: { type: String, trim: true }, // e.g., S, M, L, XL, Free Size
    color: { type: String, trim: true }, // e.g., Black, Blue, Silver
    material: { type: String, trim: true }, // e.g., Cotton, Leather, Silver
    gender: { type: String, enum: ['men', 'women', 'unisex'] }, // for apparel/shoes
  },

  sku: { type: String, required: true, unique: true, trim: true },

  costPrice: {
    type: Number,
    required: true,
    min: [0, 'Cost price cannot be negative'],
    select: false
  },
  price: {
    type: Number,
    required: true,
    min: [0, 'Price cannot be negative']
  },
  salePrice: {
    type: Number,
    min: [0, 'Sale price cannot be negative'],
    validate: {
      validator: function (value) {
        // return !value || value < this.price;
        return !value || value >= this.price
      },
      message: 'Sale price must be less than regular price'
    }
  },

  stock: { type: Number, required: true, min: 0 },
  lowStockThreshold: { type: Number, default: 5, min: 1 },

  images: [{
    public_id: { type: String, required: true },
    url: { type: String, required: true },
    isDefault: { type: Boolean, default: false }
  }],

  weight: {
    value: { type: Number, min: 0 },
    unit: { type: String, enum: ['g', 'kg', 'lb', 'oz'], default: 'g' }
  },

  dimensions: {
    length: { type: Number, min: 0 },
    width: { type: Number, min: 0 },
    height: { type: Number, min: 0 },
    unit: { type: String, enum: ['cm', 'in', 'mm'], default: 'cm' }
  },

  barcode: { type: String, trim: true },

  status: { type: String, enum: ['active', 'inactive', 'discontinued'], default: 'active' }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtuals for profit and margin
variantSchema.virtual('profit').get(function () {
  const sellingPrice = this.salePrice || this.price;
  return sellingPrice - this.costPrice;
});
variantSchema.virtual('profitMargin').get(function () {
  const sellingPrice = this.salePrice || this.price;
  return ((sellingPrice - this.costPrice) / sellingPrice) * 100;
});
variantSchema.virtual('markupPercentage').get(function () {
  return ((this.price - this.costPrice) / this.costPrice) * 100;
});

// Product Schema
const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 200 },
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
  description: { type: String, required: true, trim: true },
  shortDescription: { type: String, trim: true, maxlength: 500 },

  baseSku: { type: String, required: true, trim: true },

  type: {
    type: String,
    required: true,
    enum: ['tshirt', 'shirt', 'shoes', 'jewellery', 'fashion-jewellery']
  },

  categories: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: true
  }],
  brand: { type: mongoose.Schema.Types.ObjectId,
     ref: 'Brand',
      required: true },

  featuredImage: {
    public_id: { type: String, required: true },
    url: { type: String, required: true }
  },
  gallery: [{
    public_id: { type: String, required: true },
    url: { type: String, required: true }
  }],

  variants: [variantSchema],

  variantOptions: [{
    name: { type: String, required: true, enum: ['size', 'color', 'material', 'gender'] },
    values: [{ type: String, required: true }]
  }],

  basePrice: { type: Number, required: true, min: 0 },

  tax: {
    taxable: { type: Boolean, default: true },
    taxClass: { type: String, default: 'standard' },
    taxRate: { type: Number, default: 0 }
  },

  specifications: [{ name: { type: String, required: true }, value: { type: String, required: true } }],

  careInstructions: { type: String, trim: true }, // for apparel/shoes
  materialDetails: { type: String, trim: true }, // e.g., 100% Cotton, Sterling Silver
  occasion: [{ type: String, trim: true }], // e.g., Casual, Party, Formal
  style: { type: String, trim: true }, // e.g., Slim Fit, Ethnic, Sports

  tags: [{ type: String, trim: true }],

  meta: {
    title: { type: String, trim: true },
    description: { type: String, trim: true },
    keywords: [{ type: String, trim: true }]
  },

  status: { type: String, enum: ['draft', 'published', 'archived'], default: 'draft' },
  featured: { type: Boolean, default: false },
  isNewArrival: { type: Boolean, default: true },
  isBestseller: { type: Boolean, default: false },

  relatedProducts: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
  crossSells: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
  upSells: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],

  reviews: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Review' }],
  averageRating: { type: Number, default: 0, min: 0, max: 5 },
  numReviews: { type: Number, default: 0 },
  totalSold: { type: Number, default: 0 },

  shipping: {
    required: { type: Boolean, default: true },
    freeShipping: { type: Boolean, default: false },
    shippingClass: { type: String, default: 'standard' }
  },

  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Users', required: true },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Users' }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtuals for price and stock
productSchema.virtual('inStock').get(function () {
  return this.variants?.some(v => v.stock > 0 && v.status === 'active') || false;
});
productSchema.virtual('lowestPrice').get(function () {
  if (!this.variants?.length) return this.basePrice;
  const prices = this.variants.map(v => v.salePrice || v.price);
  return Math.min(...prices);
});
productSchema.virtual('highestPrice').get(function () {
  if (!this.variants?.length) return this.basePrice;
  const prices = this.variants.map(v => v.price);
  return Math.max(...prices);
});
productSchema.virtual('priceRange').get(function () {
  const low = this.lowestPrice;
  const high = this.highestPrice;
  return low === high ? `₹${low}` : `₹${low} - ₹${high}`;
});
productSchema.virtual('discountPercentage').get(function () {
  const discounted = this.variants?.filter(v => v.salePrice) || [];
  if (!discounted.length) return 0;
  const discounts = discounted.map(v => Math.round(((v.price - v.salePrice) / v.price) * 100));
  return Math.max(...discounts);
});

// Middleware: Ensure product has at least one variant
productSchema.pre('save', function (next) {
  if (!this.variants ?.length ) {
    return next(new Error('Product must have at least one variant'));
  }



  // Auto-update variantOptions
  const optionsMap = new Map();
  this.variants.forEach(variant => {
    Object.entries(variant.attributes).forEach(([key, value]) => {
      if (value) {
        if (!optionsMap.has(key)) optionsMap.set(key, new Set());
        optionsMap.get(key).add(value);
      }
    });
  });
  this.variantOptions = Array.from(optionsMap).map(([name, set]) => ({
    name,
    values: [...set]
  }));

  next();
});

// Indexes
productSchema.index({ name: 'text', description: 'text', 'meta.keywords': 'text', tags: 'text' });
// productSchema.index({ slug: 1 }, { unique: true });
productSchema.index({ status: 1, brand: 1, categories: 1 });
productSchema.index({ 'variants.price': 1, 'variants.stock': 1 });

const Product = mongoose.models.Product || mongoose.model('Product', productSchema);
export default Product;
