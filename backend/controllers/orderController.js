import Order from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
// import Coupon from '../Models/Coupon.js';
import Address from '../models/Address.js';
import mongoose from 'mongoose';
import { sendOrderConfirmationEmail, sendOrderStatusUpdateEmail } from '../utils/emailService.js';
// import { generateInvoicePDF } from '../utils/invoiceGenerator.js';

// Create a new order
export const createOrder = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  
  try {
    const {
      items,
      shippingAddressId,
      billingAddressId,
      paymentMethod,
      shippingMethod,
      couponCode,
      customerNote,
      isGift,
      giftMessage,
      deliveryInstructions
    } = req.body;
    
    // Generate order number
    const orderNumber = await Order.generateOrderNumber();
    
    // Retrieve shipping address from Address model
    const shippingAddress = await Address.findOne({
      _id: shippingAddressId,
      user: req.user._id,
      isActive: true
    });
    
    if (!shippingAddress) {
      return res.status(404).json({
        success: false,
        message: 'Shipping address not found'
      });
    }
    
    // Retrieve billing address from Address model or use shipping address
    let billingAddress;
    if (billingAddressId && billingAddressId !== shippingAddressId) {
      billingAddress = await Address.findOne({
        _id: billingAddressId,
        user: req.user._id,
        isActive: true
      });
      
      if (!billingAddress) {
        return res.status(404).json({
          success: false,
          message: 'Billing address not found'
        });
      }
    } else {
      // Use shipping address as billing address
      billingAddress = shippingAddress;
    }
    
    // Create address snapshots for the order
    const shippingAddressSnapshot = {
      fullName: shippingAddress.fullName,
      phoneNumber: shippingAddress.phoneNumber,
      alternatePhone: shippingAddress.alternatePhone,
      addressLine1: shippingAddress.addressLine1,
      addressLine2: shippingAddress.addressLine2,
      landmark: shippingAddress.landmark,
      city: shippingAddress.city,
      state: shippingAddress.state,
      pincode: shippingAddress.pincode,
      country: shippingAddress.country,
      addressType: shippingAddress.addressType
    };
    
    const billingAddressSnapshot = {
      fullName: billingAddress.fullName,
      phoneNumber: billingAddress.phoneNumber,
      alternatePhone: billingAddress.alternatePhone,
      addressLine1: billingAddress.addressLine1,
      addressLine2: billingAddress.addressLine2,
      landmark: billingAddress.landmark,
      city: billingAddress.city,
      state: billingAddress.state,
      pincode: billingAddress.pincode,
      country: billingAddress.country,
      addressType: billingAddress.addressType
    };
    
    // Validate and process items
    const processedItems = [];
    let subtotal = 0;
    let taxAmount = 0;
    
    for (const item of items) {
      // Find product and validate
      const product = await Product.findById(item.product).select('name variants tax basePrice');
      
      if (!product) {
        throw new Error(`Product not found: ${item.product}`);
      }
      
      // Find variant
      const variant = product.variants.id(item.variant);
      
      if (!variant) {
        throw new Error(`Variant not found for product: ${product._id}`);
      }
      
      // Check stock
      if (variant.stock < item.quantity) {
        throw new Error(`Insufficient stock for ${product.name} (${variant.sku})`);
      }
      
      // Calculate price
      const price = variant.salePrice || variant.price;
      const itemSubtotal = price * item.quantity;
      
      // Calculate tax
      const itemTaxRate = product.tax.taxRate || 0;
      const itemTaxAmount = product.tax.taxable ? (itemSubtotal * itemTaxRate / 100) : 0;
      
      // Create order item
      const orderItem = {
        product: product._id,
        variant: variant._id,
        name: product.name,
        sku: variant.sku,
        variantAttributes: variant.attributes,
        price: variant.price,
        salePrice: variant.salePrice,
        quantity: item.quantity,
        image: variant.images && variant.images.length > 0 ? variant.images[0].url : null,
        subtotal: itemSubtotal,
        taxAmount: itemTaxAmount,
        taxRate: itemTaxRate,
        taxClass: product.tax.taxClass
      };
      
      processedItems.push(orderItem);
      subtotal += itemSubtotal;
      taxAmount += itemTaxAmount;
      
      // Update product stock
      variant.stock -= item.quantity;
      variant.reservedStock += item.quantity;
      await product.save({ session });
    }
    
    // Process shipping cost
    const shippingCost = shippingMethod.cost || 0;
    
    // Process coupon if provided
    let discountAmount = 0;
    let couponApplied = null;
    
    if (couponCode) {
      const coupon = await Coupon.findOne({ code: couponCode, status: 'active' });
      
      if (coupon && coupon.isActive) {
        // Calculate discount
        const discountResult = coupon.calculateDiscount(subtotal);
        
        if (discountResult.valid) {
          discountAmount = discountResult.discountAmount;
          
          couponApplied = {
            coupon: coupon._id,
            code: coupon.code,
            type: coupon.type,
            value: coupon.value,
            discountAmount
          };
          
          // Update coupon usage
          coupon.usedCount += 1;
          
          // Add user to usedBy array or increment count if already used
          const userUsage = coupon.usedBy.find(u => u.user.toString() === req.user._id.toString());
          
          if (userUsage) {
            userUsage.usedCount += 1;
            userUsage.lastUsed = new Date();
          } else {
            coupon.usedBy.push({
              user: req.user._id,
              usedCount: 1,
              lastUsed: new Date()
            });
          }
          
          await coupon.save({ session });
        }
      }
    }
    
    // Calculate total
    const total = subtotal + taxAmount + shippingCost - discountAmount;
    
    // Create tax summary
    const taxClassMap = new Map();
    
    processedItems.forEach(item => {
      if (item.taxAmount > 0) {
        const key = `${item.taxClass}-${item.taxRate}`;
        
        if (!taxClassMap.has(key)) {
          taxClassMap.set(key, {
            taxClass: item.taxClass,
            taxRate: item.taxRate,
            taxableAmount: 0,
            taxAmount: 0
          });
        }
        
        const taxSummary = taxClassMap.get(key);
        taxSummary.taxableAmount += item.subtotal;
        taxSummary.taxAmount += item.taxAmount;
      }
    });
    
    const taxSummary = Array.from(taxClassMap.values());
    
    // Create payment details
    const paymentDetails = {
      method: paymentMethod,
      status: paymentMethod === 'cod' ? 'pending' : 'processing'
    };
    
    // Create shipping method details
    const processedShippingMethod = {
      name: shippingMethod.name,
      carrier: shippingMethod.carrier,
      cost: shippingMethod.cost,
      estimatedDelivery: shippingMethod.estimatedDelivery
    };
    
    // Calculate estimated delivery date
    const now = new Date();
    const maxDays = shippingMethod.estimatedDelivery.max;
    const estimatedDeliveryDate = new Date(now);
    estimatedDeliveryDate.setDate(now.getDate() + maxDays);
    
    // Create order
    const order = new Order({
      orderNumber,
      user: req.user._id,
      items: processedItems,
      shippingAddress: shippingAddressSnapshot,
      billingAddress: billingAddressSnapshot,
      paymentDetails,
      shippingMethod: processedShippingMethod,
      subtotal,
      taxAmount,
      shippingCost,
      discountAmount,
      total,
      couponApplied,
      taxSummary,
      status: 'pending',
      customerNote,
      isGift: isGift || false,
      giftMessage,
      deliveryInstructions,
      estimatedDeliveryDate,
      deviceInfo: {
        ip: req.ip,
        userAgent: req.headers['user-agent'],
        deviceType: req.headers['user-agent'].includes('Mobile') ? 'mobile' : 'desktop'
      },
      source: req.headers['x-source'] || 'website'
    });
    
    await order.save({ session });
    
    // Update user's order count
    await User.findByIdAndUpdate(
      req.user._id,
      { 
        $inc: { orderCount: 1 },
        $set: { lastOrderDate: new Date() }
      },
      { session }
    );
    
    // Commit transaction
    await session.commitTransaction();
    session.endSession();
    
    // Send order confirmation email (async, don't await)
    sendOrderConfirmationEmail(req.user.email, {
      orderNumber: order.orderNumber,
      customerName: req.user.fullName,
      orderDate: order.createdAt,
      items: order.items,
      total: order.total
    }).catch(err => console.error('Error sending order confirmation email:', err));
    
    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      order: {
        _id: order._id,
        orderNumber: order.orderNumber,
        total: order.total,
        status: order.status,
        createdAt: order.createdAt
      }
    });
    
  } catch (error) {
    // Abort transaction on error
    await session.abortTransaction();
    session.endSession();
    
    console.error('Error creating order:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating order',
      error: error.message
    });
  }
};

// Get all orders (admin)
export const getOrders = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search = '',
      status,
      paymentStatus,
      fromDate,
      toDate,
      minAmount,
      maxAmount,
      sortBy = 'createdAt',
      order = 'desc'
    } = req.query;
    
    // Build query
    const query = {};
    
    // Search by order number, customer name, or email
    if (search) {
      // If search is a valid ObjectId, search by _id as well
      const isValidObjectId = mongoose.isValidObjectId(search);
      
      query.$or = [
        { orderNumber: { $regex: search, $options: 'i' } },
        { 'shippingAddress.fullName': { $regex: search, $options: 'i' } },
        { 'shippingAddress.phoneNumber': { $regex: search, $options: 'i' } }
      ];
      
      if (isValidObjectId) {
        query.$or.push({ _id: search });
      }
    }
    
    // Filter by status
    if (status) {
      query.status = status;
    }
    
    // Filter by payment status
    if (paymentStatus) {
      query['paymentDetails.status'] = paymentStatus;
    }
    
    // Filter by date range
    if (fromDate && toDate) {
      query.createdAt = {
        $gte: new Date(fromDate),
        $lte: new Date(toDate)
      };
    } else if (fromDate) {
      query.createdAt = { $gte: new Date(fromDate) };
    } else if (toDate) {
      query.createdAt = { $lte: new Date(toDate) };
    }
    
    // Filter by amount range
    if (minAmount || maxAmount) {
      query.total = {};
      if (minAmount) query.total.$gte = Number(minAmount);
      if (maxAmount) query.total.$lte = Number(maxAmount);
    }
    
    // Sort options
    const sortOptions = {};
    sortOptions[sortBy] = order === 'asc' ? 1 : -1;
    
    // Execute query with pagination
    const orders = await Order.find(query)
      .populate('user', 'fullName email phoneNumber')
      .sort(sortOptions)
      .skip((page - 1) * limit)
      .limit(Number(limit));
    
    // Get total count for pagination
    const total = await Order.countDocuments(query);
    
    res.json({
      success: true,
      orders,
      total,
      pages: Math.ceil(total / limit),
      currentPage: Number(page)
    });
    
  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching orders',
      error: error.message
    });
  }
};

// Get user orders (for customer)
export const getUserOrders = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      status,
      sortBy = 'createdAt',
      order = 'desc'
    } = req.query;
    
    // Build query
    const query = { user: req.user._id };
    
    // Filter by status
    if (status) {
      query.status = status;
    }
    
    // Sort options
    const sortOptions = {};
    sortOptions[sortBy] = order === 'asc' ? 1 : -1;
    
    // Execute query with pagination
    const orders = await Order.find(query)
      .sort(sortOptions)
      .skip((page - 1) * limit)
      .limit(Number(limit));
    
    // Get total count for pagination
    const total = await Order.countDocuments(query);
    
    res.json({
      success: true,
      orders,
      total,
      pages: Math.ceil(total / limit),
      currentPage: Number(page)
    });
    
  } catch (error) {
    console.error('Error fetching user orders:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching your orders',
      error: error.message
    });
  }
};

// Get order by ID
export const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const order = await Order.findById(id)
      .populate('user', 'fullName email phoneNumber')
      .populate('items.product', 'name slug')
      .populate('couponApplied.coupon', 'code type value');
    
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }
    
    // Check if user is authorized to view this order
    if (req.user.role !== 'admin' && order.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to view this order'
      });
    }
    
    res.json({
      success: true,
      order
    });
    
  } catch (error) {
    console.error('Error fetching order:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching order details',
      error: error.message
    });
  }
};

// Get order by order number
export const getOrderByNumber = async (req, res) => {
  try {
    const { orderNumber } = req.params;
    
    const order = await Order.findOne({ orderNumber })
      .populate('user', 'fullName email phoneNumber')
      .populate('items.product', 'name slug')
      .populate('couponApplied.coupon', 'code type value');
    
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }
    
    // Check if user is authorized to view this order
    if (req.user.role !== 'admin' && order.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to view this order'
      });
    }
    
    res.json({
      success: true,
      order
    });
    
  } catch (error) {
    console.error('Error fetching order:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching order details',
      error: error.message
    });
  }
};

// Update order status
export const updateOrderStatus = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  
  try {
    const { id } = req.params;
    const { status, comment } = req.body;
    
    // Validate status
    const validStatuses = [
      'pending', 'processing', 'confirmed', 'packed', 'shipped', 
      'out_for_delivery', 'delivered', 'cancelled', 'returned', 
      'refunded', 'failed', 'on_hold'
    ];
    
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order status'
      });
    }
    
    // Find order
    const order = await Order.findById(id).populate('user', 'email fullName');
    
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }
    
    // Handle special status changes
    if (status === 'cancelled') {
      // Return items to inventory
      for (const item of order.items) {
        const product = await Product.findById(item.product);
        if (product) {
          const variant = product.variants.id(item.variant);
          if (variant) {
            variant.reservedStock -= item.quantity;
            variant.stock += item.quantity;
            await product.save({ session });
          }
        }
      }
      
      // Update cancellation details
      order.isCancelled = true;
      order.cancelledAt = new Date();
      order.cancellationReason = comment || 'Cancelled by admin';
      order.cancelledBy = 'admin';
    }
    
    if (status === 'delivered') {
      // Update delivery date
      order.actualDeliveryDate = new Date();
      
      // Update payment status for COD orders
      if (order.paymentDetails.method === 'cod' && order.paymentDetails.status === 'pending') {
        order.paymentDetails.status = 'completed';
        order.paymentDetails.paidAt = new Date();
      }
    }
    
    if (status === 'shipped') {
      // Ensure tracking info is provided
      if (!req.body.trackingNumber) {
        return res.status(400).json({
          success: false,
          message: 'Tracking number is required for shipped status'
        });
      }
      
      // Update shipping method with tracking info
      order.shippingMethod.trackingNumber = req.body.trackingNumber;
      order.shippingMethod.trackingUrl = req.body.trackingUrl || '';
    }
    
    // Add status history
    order.statusHistory.push({
      status,
      timestamp: new Date(),
      comment: comment || `Status updated to ${status}`
    });
    
    // Update order status
    order.status = status;
    
    // Save order
    await order.save({ session });
    
    // Commit transaction
    await session.commitTransaction();
    session.endSession();
    
    // Send order status update email
    sendOrderStatusUpdateEmail(order.user.email, {
      orderNumber: order.orderNumber,
      customerName: order.user.fullName,
      newStatus: status,
      comment: comment || `Status updated to ${status}`
    }).catch(err => console.error('Error sending order status update email:', err));
    
    res.json({
      success: true,
      message: 'Order status updated successfully',
      order: {
        _id: order._id,
        orderNumber: order.orderNumber,
        status: order.status,
        statusHistory: order.statusHistory
      }
    });
    
  } catch (error) {
    // Abort transaction on error
    await session.abortTransaction();
    session.endSession();
    
    console.error('Error updating order status:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating order status',
      error: error.message
    });
  }
};

// Cancel order
export const cancelOrder = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  
  try {
    const { id } = req.params;
    
    // Find order
    const order = await Order.findById(id).populate('user', 'email fullName');
    
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }
    
    // Check if order can be cancelled
    if (order.status !== 'pending' && order.status !== 'processing') {
      return res.status(400).json({
        success: false,
        message: 'Order cannot be cancelled'
      });
    }
    
    // Return items to inventory
    for (const item of order.items) {
      const product = await Product.findById(item.product);
      if (product) {
        const variant = product.variants.id(item.variant);
        if (variant) {
          variant.reservedStock -= item.quantity;
          variant.stock += item.quantity;
          await product.save({ session });
        }
      }
    }
    
    // Update cancellation details
    order.isCancelled = true;
    order.cancelledAt = new Date();
    order.cancellationReason = req.body.reason || 'Cancelled by user';
    order.cancelledBy = 'user';
    
    // Add status history
    order.statusHistory.push({
      status: 'cancelled',
      timestamp: new Date(),
      comment: req.body.reason || 'Cancelled by user'
    });
    
    // Update order status
    order.status = 'cancelled';
    
    // Save order
    await order.save({ session });
    
    // Commit transaction
    await session.commitTransaction();
    session.endSession();
    
    // Send order status update email
    sendOrderStatusUpdateEmail(order.user.email, {
      orderNumber: order.orderNumber,
      customerName: order.user.fullName,
      newStatus: 'cancelled',
      comment: req.body.reason || 'Cancelled by user'
    }).catch(err => console.error('Error sending order status update email:', err));
    
    res.json({
      success: true,
      message: 'Order cancelled successfully',
      order: {
        _id: order._id,
        orderNumber: order.orderNumber,
        status: order.status,
        statusHistory: order.statusHistory
      }
    });
    
  } catch (error) {
    // Abort transaction on error
    await session.abortTransaction();
    session.endSession();
    
    console.error('Error cancelling order:', error);
    res.status(500).json({
      success: false,
      message: 'Error cancelling order',
      error: error.message
    });
  }
};

// Generate invoice
export const generateInvoice = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Find order
    const order = await Order.findById(id)
      .populate('user', 'fullName email phoneNumber')
      .populate('items.product', 'name slug')
      .populate('couponApplied.coupon', 'code type value');
    
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }
    
    // Check if user is authorized to view this order
    if (req.user.role !== 'admin' && order.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to view this order'
      });
    }
    
    // Generate invoice PDF
    const invoiceBuffer = await generateInvoicePDF(order);
    
    // Set response headers
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=invoice_${order.orderNumber}.pdf`);
    
    // Send the PDF as a response
    res.send(invoiceBuffer);
    
  } catch (error) {
    console.error('Error generating invoice:', error);
    res.status(500).json({
      success: false,
      message: 'Error generating invoice',
      error: error.message
    });
  }
};

// Update payment status
export const updatePaymentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { paymentStatus, transactionId, paymentMethod } = req.body;
    
    // Validate payment status
    const validPaymentStatuses = ['pending', 'processing', 'completed', 'failed', 'refunded'];
    
    if (!validPaymentStatuses.includes(paymentStatus)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid payment status'
      });
    }
    
    // Find order
    const order = await Order.findById(id);
    
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }
    
    // Update payment details
    order.paymentDetails.status = paymentStatus;
    
    if (transactionId) {
      order.paymentDetails.transactionId = transactionId;
    }
    
    if (paymentMethod) {
      order.paymentDetails.method = paymentMethod;
    }
    
    if (paymentStatus === 'completed') {
      order.paymentDetails.paidAt = new Date();
    }
    
    // Add payment history
    order.paymentDetails.history = order.paymentDetails.history || [];
    order.paymentDetails.history.push({
      status: paymentStatus,
      timestamp: new Date(),
      transactionId: transactionId || order.paymentDetails.transactionId,
      updatedBy: req.user._id
    });
    
    await order.save();
    
    res.json({
      success: true,
      message: 'Payment status updated successfully',
      paymentDetails: order.paymentDetails
    });
    
  } catch (error) {
    console.error('Error updating payment status:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating payment status',
      error: error.message
    });
  }
};

// Process refund
export const processRefund = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  
  try {
    const { id } = req.params;
    const { amount, reason, refundMethod } = req.body;
    
    // Find order
    const order = await Order.findById(id).populate('user', 'email fullName');
    
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }
    
    // Validate refund amount
    if (!amount || amount <= 0 || amount > order.total) {
      return res.status(400).json({
        success: false,
        message: 'Invalid refund amount'
      });
    }
    
    // Create refund record
    const refund = {
      amount,
      reason,
      method: refundMethod || order.paymentDetails.method,
      status: 'processed',
      processedAt: new Date(),
      processedBy: req.user._id
    };
    
    // Add refund to order
    order.refunds = order.refunds || [];
    order.refunds.push(refund);
    
    // Update payment status
    order.paymentDetails.status = 'refunded';
    
    // Update order status if full refund
    if (amount === order.total) {
      order.status = 'refunded';
      
      // Add status history
      order.statusHistory.push({
        status: 'refunded',
        timestamp: new Date(),
        comment: reason || 'Full refund processed'
      });
    }
    
    await order.save({ session });
    
    // Commit transaction
    await session.commitTransaction();
    session.endSession();
    
    // Send refund notification email
    sendOrderStatusUpdateEmail(order.user.email, {
      orderNumber: order.orderNumber,
      customerName: order.user.fullName,
      newStatus: 'refunded',
      comment: `Refund of ${amount} processed. Reason: ${reason || 'Not specified'}`
    }).catch(err => console.error('Error sending refund notification email:', err));
    
    res.json({
      success: true,
      message: 'Refund processed successfully',
      refund
    });
    
  } catch (error) {
    // Abort transaction on error
    await session.abortTransaction();
    session.endSession();
    
    console.error('Error processing refund:', error);
    res.status(500).json({
      success: false,
      message: 'Error processing refund',
      error: error.message
    });
  }
};

// Get order statistics
export const getOrderStats = async (req, res) => {
  try {
    const { period = '30days' } = req.query;
    
    // Calculate date range based on period
    const endDate = new Date();
    let startDate = new Date();
    
    switch (period) {
      case '7days':
        startDate.setDate(endDate.getDate() - 7);
        break;
      case '30days':
        startDate.setDate(endDate.getDate() - 30);
        break;
      case '90days':
        startDate.setDate(endDate.getDate() - 90);
        break;
      case '6months':
        startDate.setMonth(endDate.getMonth() - 6);
        break;
      case '1year':
        startDate.setFullYear(endDate.getFullYear() - 1);
        break;
      default:
        startDate.setDate(endDate.getDate() - 30);
    }
    
    // Get total orders
    const totalOrders = await Order.countDocuments();
    
    // Get orders in period
    const ordersInPeriod = await Order.countDocuments({
      createdAt: { $gte: startDate, $lte: endDate }
    });
    
    // Get total revenue
    const revenueResult = await Order.aggregate([
      {
        $match: {
          status: { $nin: ['cancelled', 'refunded', 'failed'] }
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$total' }
        }
      }
    ]);
    
    const totalRevenue = revenueResult.length > 0 ? revenueResult[0].total : 0;
    
    // Get revenue in period
    const periodRevenueResult = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate, $lte: endDate },
          status: { $nin: ['cancelled', 'refunded', 'failed'] }
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$total' }
        }
      }
    ]);
    
    const periodRevenue = periodRevenueResult.length > 0 ? periodRevenueResult[0].total : 0;
    
    // Get status breakdown
    const statusBreakdown = await Order.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);
    
    // Get daily orders for the period
    const dailyOrders = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
          revenue: { $sum: '$total' }
        }
      },
      {
        $sort: { _id: 1 }
      }
    ]);
    
    res.json({
      success: true,
      stats: {
        totalOrders,
        ordersInPeriod,
        totalRevenue,
        periodRevenue,
        statusBreakdown,
        dailyOrders
      }
    });
    
  } catch (error) {
    console.error('Error fetching order statistics:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching order statistics',
      error: error.message
    });
  }
};

// Export orders
export const exportOrders = async (req, res) => {
  try {
    const { format = 'json', fromDate, toDate, status } = req.query;
    
    // Build query
    const query = {};
    
    // Filter by date range
    if (fromDate && toDate) {
      query.createdAt = {
        $gte: new Date(fromDate),
        $lte: new Date(toDate)
      };
    } else if (fromDate) {
      query.createdAt = { $gte: new Date(fromDate) };
    } else if (toDate) {
      query.createdAt = { $lte: new Date(toDate) };
    }
    
    // Filter by status
    if (status) {
      query.status = status;
    }
    
    // Get orders
    const orders = await Order.find(query)
      .populate('user', 'fullName email phoneNumber')
      .sort({ createdAt: -1 });
    
    // Format orders for export
    const formattedOrders = orders.map(order => ({
      orderNumber: order.orderNumber,
      date: order.createdAt,
      customer: order.user ? order.user.fullName : 'Guest',
      email: order.user ? order.user.email : '',
      phone: order.user ? order.user.phoneNumber : '',
      total: order.total,
      status: order.status,
      paymentMethod: order.paymentDetails.method,
      paymentStatus: order.paymentDetails.status,
      items: order.items.length
    }));
    
    // Return data in requested format
    if (format === 'csv') {
      // Generate CSV
      const fields = Object.keys(formattedOrders[0]);
      const csv = [
        fields.join(','),
        ...formattedOrders.map(order => 
          fields.map(field => {
            let value = order[field];
            // Handle dates
            if (value instanceof Date) {
              value = value.toISOString().split('T')[0];
            }
            // Escape commas
            if (typeof value === 'string' && value.includes(',')) {
              value = `"${value}"`;
            }
            return value;
          }).join(',')
        )
      ].join('\n');
      
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=orders.csv');
      res.send(csv);
    } else {
      // Return JSON
      res.json({
        success: true,
        orders: formattedOrders
      });
    }
    
  } catch (error) {
    console.error('Error exporting orders:', error);
    res.status(500).json({
      success: false,
      message: 'Error exporting orders',
      error: error.message
    });
  }
};

// Add order note
export const addOrderNote = async (req, res) => {
  try {
    const { id } = req.params;
    const { note, isPrivate = true } = req.body;
    
    if (!note || note.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Note cannot be empty'
      });
    }
    
    const order = await Order.findById(id);
    
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }
    
    // Initialize notes array if it doesn't exist
    order.notes = order.notes || [];
    
    // Add the note
    order.notes.push({
      content: note,
      isPrivate,
      addedBy: req.user._id,
      addedAt: new Date()
    });
    
    await order.save();
    
    res.json({
      success: true,
      message: 'Note added successfully',
      notes: order.notes
    });
    
  } catch (error) {
    console.error('Error adding order note:', error);
    res.status(500).json({
      success: false,
      message: 'Error adding order note',
      error: error.message
    });
  }
};

// Delete order note
export const deleteOrderNote = async (req, res) => {
  try {
    const { id, noteId } = req.params;
    
    const order = await Order.findById(id);
    
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }
    
    // Find the note index
    const noteIndex = order.notes.findIndex(note => note._id.toString() === noteId);
    
    if (noteIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Note not found'
      });
    }
    
    // Remove the note
    order.notes.splice(noteIndex, 1);
    
    await order.save();
    
    res.json({
      success: true,
      message: 'Note deleted successfully',
      notes: order.notes
    });
    
  } catch (error) {
    console.error('Error deleting order note:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting order note',
      error: error.message
    });
  }
};

// Add tracking information
export const addTrackingInfo = async (req, res) => {
  try {
    const { id } = req.params;
    const { trackingNumber, trackingUrl, carrier } = req.body;
    
    if (!trackingNumber) {
      return res.status(400).json({
        success: false,
        message: 'Tracking number is required'
      });
    }
    
    const order = await Order.findById(id);
    
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }
    
    // Update shipping method with tracking info
    order.shippingMethod.trackingNumber = trackingNumber;
    order.shippingMethod.trackingUrl = trackingUrl || '';
    
    if (carrier) {
      order.shippingMethod.carrier = carrier;
    }
    
    // If order is not yet shipped, update status
    if (order.status === 'packed' || order.status === 'processing' || order.status === 'confirmed') {
      order.status = 'shipped';
      
      // Add status history
      order.statusHistory.push({
        status: 'shipped',
        timestamp: new Date(),
        comment: `Order shipped with tracking number: ${trackingNumber}`
      });
    }
    
    await order.save();
    
    // Send tracking info to customer
    sendOrderStatusUpdateEmail(order.user.email, {
      orderNumber: order.orderNumber,
      customerName: order.user.fullName,
      newStatus: 'shipped',
      comment: `Your order has been shipped. Tracking number: ${trackingNumber}`
    }).catch(err => console.error('Error sending tracking info email:', err));
    
    res.json({
      success: true,
      message: 'Tracking information added successfully',
      shippingMethod: order.shippingMethod
    });
    
  } catch (error) {
    console.error('Error adding tracking information:', error);
    res.status(500).json({
      success: false,
      message: 'Error adding tracking information',
      error: error.message
    });
  }
};

// Get recent orders
export const getRecentOrders = async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    
    const orders = await Order.find()
      .populate('user', 'fullName email')
      .sort({ createdAt: -1 })
      .limit(Number(limit));
    
    res.json({
      success: true,
      orders
    });
    
  } catch (error) {
    console.error('Error fetching recent orders:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching recent orders',
      error: error.message
    });
  }
};

// Bulk update order status
export const bulkUpdateOrderStatus = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  
  try {
    const { orderIds, status, comment } = req.body;
    
    if (!orderIds || !Array.isArray(orderIds) || orderIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Order IDs are required'
      });
    }
    
    // Validate status
    const validStatuses = [
      'pending', 'processing', 'confirmed', 'packed', 'shipped', 
      'out_for_delivery', 'delivered', 'cancelled', 'returned', 
      'refunded', 'failed', 'on_hold'
    ];
    
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order status'
      });
    }
    
    // Update orders
    const updatePromises = orderIds.map(async (id) => {
      const order = await Order.findById(id).populate('user', 'email fullName');
      
      if (!order) {
        return { id, success: false, message: 'Order not found' };
      }
      
      // Add status history
      order.statusHistory.push({
        status,
        timestamp: new Date(),
        comment: comment || `Status updated to ${status}`
      });
      
      // Update order status
      order.status = status;
      
      await order.save({ session });
      
      // Send order status update email
      sendOrderStatusUpdateEmail(order.user.email, {
        orderNumber: order.orderNumber,
        customerName: order.user.fullName,
        newStatus: status,
        comment: comment || `Status updated to ${status}`
      }).catch(err => console.error('Error sending order status update email:', err));
      
      return { id, success: true };
    });
    
    const results = await Promise.all(updatePromises);
    
    // Commit transaction
    await session.commitTransaction();
    session.endSession();
    
    res.json({
      success: true,
      message: 'Orders updated successfully',
      results
    });
    
  } catch (error) {
    // Abort transaction on error
    await session.abortTransaction();
    session.endSession();
    
    console.error('Error updating orders:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating orders',
      error: error.message
    });
  }
};
