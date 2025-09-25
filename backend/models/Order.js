import mongoose from 'mongoose';

/* ========================
   Order Item Schema
   ======================== */
const orderItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  variant: {
    type: mongoose.Schema.Types.ObjectId,
    required: true
  },
  name: { type: String, required: true }, // Product name
  sku: { type: String, required: true }, // Unique SKU
  category: {
    type: String,
    enum: ['tshirt', 'shirt', 'shoes', 'silver-jewellery', 'fashion-jewellery'],
    required: true
  },
  variantAttributes: {
    size: String,       // For apparel & shoes
    color: String,      // For apparel, shoes, jewellery
    material: String,   // Cotton, Sterling Silver, etc.
    gender: { type: String, enum: ['men', 'women', 'unisex'] }
  },
  price: { type: Number, required: true },
  salePrice: { type: Number }, // Must be <= price (validated on product schema)
  quantity: { type: Number, required: true, min: 1 },
  image: { type: String }, // Thumbnail from variant
  subtotal: { type: Number, required: true },
  taxAmount: { type: Number, default: 0 },
  taxRate: { type: Number, default: 0 },
  taxClass: { type: String, default: 'standard' }
});

/* ========================
   Shipping & Billing Schema
   ======================== */
const addressSchema = new mongoose.Schema({
  fullName: { type: String, required: true },
  phoneNumber: { type: String, required: true },
  alternatePhone: { type: String },
  addressLine1: { type: String, required: true },
  addressLine2: { type: String },
  landmark: { type: String },
  city: { type: String, required: true },
  state: { type: String, required: true },
  pincode: { type: String, required: true },
  country: { type: String, default: 'India' },
  addressType: { type: String, enum: ['home', 'work', 'other'], default: 'home' }
});

/* ========================
   Payment Schema
   ======================== */
const paymentSchema = new mongoose.Schema({
  method: {
    type: String,
    enum: ['credit_card', 'debit_card', 'upi', 'net_banking', 'wallet', 'cod', 'paypal'],
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'processing', 'completed', 'failed', 'refunded', 'partially_refunded'],
    default: 'pending'
  },
  transactionId: String,
  paymentGateway: String,
  amountPaid: { type: Number, default: 0 },
  paidAt: Date,
  refundAmount: { type: Number, default: 0 },
  refundedAt: Date,
  refundTransactionId: String,
  paymentNotes: String
});

/* ========================
   Shipping Method Schema
   ======================== */
const shippingMethodSchema = new mongoose.Schema({
  name: { type: String, required: true },
  carrier: String,
  cost: { type: Number, required: true },
  estimatedDelivery: {
    min: { type: Number, required: true },
    max: { type: Number, required: true },
    unit: { type: String, enum: ['hours', 'days'], default: 'days' }
  },
  trackingNumber: String,
  trackingUrl: String
});

/* ========================
   Order Status History
   ======================== */
const statusHistorySchema = new mongoose.Schema({
  status: {
    type: String,
    enum: [
      'pending', 'processing', 'confirmed', 'packed', 'shipped',
      'out_for_delivery', 'delivered', 'cancelled', 'returned',
      'refunded', 'failed', 'on_hold'
    ],
    required: true
  },
  timestamp: { type: Date, default: Date.now },
  comment: String,
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Users' }
});

/* ========================
   Coupon Applied Schema
   ======================== */
const couponSchema = new mongoose.Schema({
  coupon: { type: mongoose.Schema.Types.ObjectId, ref: 'Coupon', required: true },
  code: { type: String, required: true },
  type: { type: String, enum: ['percentage', 'fixed'], required: true },
  value: { type: Number, required: true },
  discountAmount: { type: Number, required: true }
});

/* ========================
   Tax Summary Schema
   ======================== */
const taxSummarySchema = new mongoose.Schema({
  taxClass: { type: String, required: true },
  taxRate: { type: Number, required: true },
  taxableAmount: { type: Number, required: true },
  taxAmount: { type: Number, required: true }
});

/* ========================
   Main Order Schema
   ======================== */
const orderSchema = new mongoose.Schema({
  orderNumber: { type: String, required: true, unique: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'Users', required: true },
  items: [orderItemSchema],
  shippingAddress: addressSchema,
  billingAddress: addressSchema,
  payment: paymentSchema,
  shippingMethod: shippingMethodSchema,

  // Summary
  subtotal: { type: Number, required: true },
  taxAmount: { type: Number, default: 0 },
  shippingCost: { type: Number, default: 0 },
  discountAmount: { type: Number, default: 0 },
  total: { type: Number, required: true },

  couponApplied: couponSchema,
  taxSummary: [taxSummarySchema],

  status: {
    type: String,
    enum: [
      'pending', 'processing', 'confirmed', 'packed', 'shipped',
      'out_for_delivery', 'delivered', 'cancelled', 'returned',
      'refunded', 'failed', 'on_hold'
    ],
    default: 'pending'
  },
  statusHistory: [statusHistorySchema],

  // Flags
  isCancelled: { type: Boolean, default: false },
  isReturned: { type: Boolean, default: false },

  // Notes
  customerNote: String,
  adminNote: String,
  giftMessage: String,
  deliveryInstructions: String,

  // Delivery
  estimatedDeliveryDate: Date,
  actualDeliveryDate: Date,

  // Invoice
  invoiceNumber: String,
  invoiceGeneratedAt: Date,

  // Device info & source
  deviceInfo: {
    ip: String,
    userAgent: String,
    deviceType: String
  },
  source: {
    type: String,
    enum: ['website', 'mobile_app', 'phone', 'in_store', 'marketplace'],
    default: 'website'
  }
}, { timestamps: true });

/* ========================
   Virtuals
   ======================== */
orderSchema.virtual('orderAge').get(function () {
  return Math.floor((Date.now() - this.createdAt) / (1000 * 60 * 60 * 24));
});

orderSchema.virtual('deliveryStatus').get(function () {
  if (this.status === 'delivered') return 'delivered';
  if (['cancelled', 'returned', 'refunded'].includes(this.status)) return 'cancelled';
  if (['shipped', 'out_for_delivery'].includes(this.status)) return 'in_transit';
  return 'processing';
});

/* ========================
   Methods
   ======================== */
orderSchema.methods.calculateTotals = function () {
  this.subtotal = this.items.reduce((sum, item) => sum + item.subtotal, 0);
  this.taxAmount = this.items.reduce((sum, item) => sum + (item.taxAmount || 0), 0);
  this.total = this.subtotal + this.taxAmount + this.shippingCost - this.discountAmount;
  return this.total;
};

orderSchema.methods.addStatusHistory = function (status, comment, userId) {
  this.status = status;
  this.statusHistory.push({ status, comment, updatedBy: userId, timestamp: new Date() });

  if (status === 'cancelled') this.isCancelled = true;
  if (status === 'returned') this.isReturned = true;
  if (status === 'delivered') this.actualDeliveryDate = new Date();
};

/* ========================
   Static Methods
   ======================== */
orderSchema.statics.generateOrderNumber = async function () {
  const date = new Date();
  const prefix = `KM${date.getFullYear()}${(date.getMonth() + 1).toString().padStart(2, '0')}${date.getDate().toString().padStart(2, '0')}`;
  
  const lastOrder = await this.findOne({ orderNumber: new RegExp(`^${prefix}`) })
    .sort({ orderNumber: -1 })
    .select('orderNumber');
  
  let nextNumber = 1;
  if (lastOrder) {
    const lastNumber = parseInt(lastOrder.orderNumber.slice(-4));
    nextNumber = lastNumber + 1;
  }
  
  return `${prefix}${nextNumber.toString().padStart(4, '0')}`;
};

const Order = mongoose.models.Order || mongoose.model('Order', orderSchema);
export default Order;
