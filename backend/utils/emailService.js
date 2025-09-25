import sendEmail from '../config/emailConfig.js';

/**
 * Send order confirmation email to customer
 * @param {string} email - Customer email address
 * @param {Object} orderData - Order data including items, total, etc.
 */
export const sendOrderConfirmationEmail = async (email, orderData) => {
  try {
    const { orderNumber, customerName, orderDate, items, total } = orderData;
    
    // Format items for email
    const itemsList = items.map(item => 
      `<tr>
        <td style="padding: 8px; border-bottom: 1px solid #ddd;">${item.name}</td>
        <td style="padding: 8px; border-bottom: 1px solid #ddd;">${item.quantity}</td>
        <td style="padding: 8px; border-bottom: 1px solid #ddd;">$${item.price.toFixed(2)}</td>
        <td style="padding: 8px; border-bottom: 1px solid #ddd;">$${(item.price * item.quantity).toFixed(2)}</td>
      </tr>`
    ).join('');
    
    // Format date
    const formattedDate = new Date(orderDate).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
    
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #333; text-align: center;">Order Confirmation</h1>
        <p>Hello ${customerName},</p>
        <p>Thank you for your order! We've received your order and are working on it.</p>
        
        <div style="background-color: #f8f8f8; padding: 15px; border-radius: 5px; margin: 20px 0;">
          <h3 style="margin-top: 0;">Order Details</h3>
          <p><strong>Order Number:</strong> ${orderNumber}</p>
          <p><strong>Order Date:</strong> ${formattedDate}</p>
        </div>
        
        <h3>Items Ordered</h3>
        <table style="width: 100%; border-collapse: collapse;">
          <thead>
            <tr style="background-color: #f2f2f2;">
              <th style="padding: 8px; text-align: left;">Item</th>
              <th style="padding: 8px; text-align: left;">Quantity</th>
              <th style="padding: 8px; text-align: left;">Price</th>
              <th style="padding: 8px; text-align: left;">Total</th>
            </tr>
          </thead>
          <tbody>
            ${itemsList}
          </tbody>
          <tfoot>
            <tr>
              <td colspan="3" style="padding: 8px; text-align: right;"><strong>Total:</strong></td>
              <td style="padding: 8px;"><strong>$${total.toFixed(2)}</strong></td>
            </tr>
          </tfoot>
        </table>
        
        <p style="margin-top: 20px;">You can track your order status by logging into your account.</p>
        
        <p>If you have any questions, please contact our customer service.</p>
        
        <p style="margin-top: 30px;">Thank you for shopping with us!</p>
        <p>The Shah Revivals Team</p>
      </div>
    `;
    
    await sendEmail({
      to: email,
      subject: `Order Confirmation - #${orderNumber}`,
      html
    });
    
    return { success: true };
  } catch (error) {
    console.error('Error sending order confirmation email:', error);
    return { success: false, error };
  }
};

/**
 * Send order status update email to customer
 * @param {string} email - Customer email address
 * @param {Object} updateData - Order update data
 */
export const sendOrderStatusUpdateEmail = async (email, updateData) => {
  try {
    const { orderNumber, customerName, newStatus, comment } = updateData;
    
    // Status display mapping
    const statusDisplay = {
      'pending': 'Pending',
      'processing': 'Processing',
      'confirmed': 'Confirmed',
      'packed': 'Packed',
      'shipped': 'Shipped',
      'out_for_delivery': 'Out for Delivery',
      'delivered': 'Delivered',
      'cancelled': 'Cancelled',
      'returned': 'Returned',
      'refunded': 'Refunded',
      'failed': 'Failed',
      'on_hold': 'On Hold'
    };
    
    // Status color mapping
    const statusColor = {
      'pending': '#f39c12',
      'processing': '#3498db',
      'confirmed': '#2ecc71',
      'packed': '#9b59b6',
      'shipped': '#1abc9c',
      'out_for_delivery': '#e67e22',
      'delivered': '#27ae60',
      'cancelled': '#e74c3c',
      'returned': '#95a5a6',
      'refunded': '#7f8c8d',
      'failed': '#c0392b',
      'on_hold': '#d35400'
    };
    
    const displayStatus = statusDisplay[newStatus] || newStatus;
    const color = statusColor[newStatus] || '#333';
    
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #333; text-align: center;">Order Status Update</h1>
        <p>Hello ${customerName},</p>
        <p>We're writing to inform you that your order status has been updated.</p>
        
        <div style="background-color: #f8f8f8; padding: 15px; border-radius: 5px; margin: 20px 0;">
          <h3 style="margin-top: 0;">Order Details</h3>
          <p><strong>Order Number:</strong> ${orderNumber}</p>
          <p><strong>New Status:</strong> <span style="color: ${color}; font-weight: bold;">${displayStatus}</span></p>
          ${comment ? `<p><strong>Comment:</strong> ${comment}</p>` : ''}
        </div>
        
        <p>You can track your order status by logging into your account.</p>
        
        <p>If you have any questions, please contact our customer service.</p>
        
        <p style="margin-top: 30px;">Thank you for shopping with us!</p>
        <p>The Shah Revivals Team</p>
      </div>
    `;
    
    await sendEmail({
      to: email,
      subject: `Order Status Update - #${orderNumber}`,
      html
    });
    
    return { success: true };
  } catch (error) {
    console.error('Error sending order status update email:', error);
    return { success: false, error };
  }
};
