/**
 * Email HTML templates for Venda Shop Kenya
 */

export function verifyEmailHtml(verifyUrl: string): string {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #f8f9fa; padding: 20px; text-align: center; border-radius: 5px; }
          .content { padding: 20px 0; }
          .button { display: inline-block; background: #007bff; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; color: #666; font-size: 12px; margin-top: 30px; border-top: 1px solid #eee; padding-top: 20px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Confirm Your Email</h1>
          </div>
          <div class="content">
            <p>Hello,</p>
            <p>Thank you for signing up with Venda Shop Kenya! To complete your registration, please confirm your email address by clicking the button below.</p>
            <a href="${verifyUrl}" class="button">Confirm Email</a>
            <p>Or copy and paste this link in your browser:</p>
            <p style="word-break: break-all; color: #0066cc;">${verifyUrl}</p>
            <p>This link will expire in 24 hours.</p>
            <p>If you didn't create this account, please ignore this email.</p>
          </div>
          <div class="footer">
            <p>&copy; 2024 Venda Shop Kenya. All rights reserved.</p>
          </div>
        </div>
      </body>
    </html>
  `;
}

export function signupWelcomeHtml(name?: string): string {
  const displayName = name ? name.split(" ")[0] : "Welcome";
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 5px; }
          .content { padding: 20px 0; }
          .feature { margin: 15px 0; padding: 15px; background: #f8f9fa; border-left: 4px solid #667eea; }
          .footer { text-align: center; color: #666; font-size: 12px; margin-top: 30px; border-top: 1px solid #eee; padding-top: 20px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Welcome to Vendachain, ${displayName}! ✅</h1>
          </div>
          <div class="content">
            <p>Your account is now ready to use!</p>
            <p>Here's what you can do:</p>
            <div class="feature">
              <strong>🛍️ Shop Products</strong><br>
              Browse and purchase from our network of verified sellers.
            </div>
            <div class="feature">
              <strong>🏪 Become a Seller</strong><br>
              Apply to sell your products and reach thousands of customers.
            </div>
            <div class="feature">
              <strong>🚚 Join as Delivery Partner</strong><br>
              Earn money by delivering orders in your area.
            </div>
            <p>If you have any questions, feel free to reach out to our support team.</p>
          </div>
          <div class="footer">
            <p>&copy; 2024 Venda Shop Kenya. All rights reserved.</p>
          </div>
        </div>
      </body>
    </html>
  `;
}

export function orderConfirmationHtml(orderData: {
  orderId: string;
  customerName: string;
  items: Array<{ name: string; quantity: number; price: number }>;
  subtotal: number;
  transportCost: number;
  total: number;
  deliveryAddress: string;
  deliveryPhone: string;
}): string {
  const itemsHtml = orderData.items
    .map(
      (item) =>
        `<tr>
          <td style="padding: 10px; border-bottom: 1px solid #eee;">${item.name}</td>
          <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: center;">${item.quantity}</td>
          <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right;">KES ${item.price.toLocaleString()}</td>
        </tr>`
    )
    .join("");

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #f8f9fa; padding: 20px; text-align: center; border-radius: 5px; }
          .content { padding: 20px 0; }
          table { width: 100%; border-collapse: collapse; margin: 20px 0; }
          .summary { background: #f8f9fa; padding: 15px; border-radius: 5px; margin: 20px 0; }
          .summary-row { display: flex; justify-content: space-between; padding: 8px 0; }
          .total { font-size: 18px; font-weight: bold; color: #667eea; border-top: 2px solid #667eea; padding-top: 10px; }
          .footer { text-align: center; color: #666; font-size: 12px; margin-top: 30px; border-top: 1px solid #eee; padding-top: 20px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Order Confirmed! 🎉</h1>
            <p style="margin: 10px 0; color: #666;">Order ID: <strong>${orderData.orderId}</strong></p>
          </div>
          <div class="content">
            <p>Hi ${orderData.customerName},</p>
            <p>Thank you for your order! We've received your payment and your order is being prepared.</p>
            
            <h3>Order Items:</h3>
            <table>
              <thead>
                <tr style="background: #f8f9fa;">
                  <th style="padding: 10px; text-align: left;">Product</th>
                  <th style="padding: 10px; text-align: center;">Qty</th>
                  <th style="padding: 10px; text-align: right;">Price</th>
                </tr>
              </thead>
              <tbody>
                ${itemsHtml}
              </tbody>
            </table>

            <div class="summary">
              <div class="summary-row">
                <span>Subtotal:</span>
                <span>KES ${orderData.subtotal.toLocaleString()}</span>
              </div>
              <div class="summary-row">
                <span>Transport Cost:</span>
                <span>KES ${orderData.transportCost.toLocaleString()}</span>
              </div>
              <div class="summary-row total">
                <span>Total:</span>
                <span>KES ${orderData.total.toLocaleString()}</span>
              </div>
            </div>

            <h3>Delivery Information:</h3>
            <p>
              <strong>Address:</strong> ${orderData.deliveryAddress}<br>
              <strong>Phone:</strong> ${orderData.deliveryPhone}
            </p>

            <p>You'll receive updates about your delivery status via email. Track your order in your account dashboard.</p>
          </div>
          <div class="footer">
            <p>&copy; 2024 Venda Shop Kenya. All rights reserved.</p>
          </div>
        </div>
      </body>
    </html>
  `;
}

export function sellerApprovalHtml(sellerData: {
  name: string;
  email: string;
}): string {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 5px; }
          .content { padding: 20px 0; }
          .feature { margin: 15px 0; padding: 15px; background: #f8f9fa; border-left: 4px solid #667eea; }
          .footer { text-align: center; color: #666; font-size: 12px; margin-top: 30px; border-top: 1px solid #eee; padding-top: 20px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Congratulations! 🎉</h1>
            <p>Your seller account has been approved!</p>
          </div>
          <div class="content">
            <p>Hi ${sellerData.name},</p>
            <p>Great news! Your seller application has been reviewed and approved. You can now start selling on Vendachain!</p>
            
            <h3>Next Steps:</h3>
            <div class="feature">
              <strong>1. Complete Your Store Setup</strong><br>
              Add your store name, description, and logo to make your store stand out.
            </div>
            <div class="feature">
              <strong>2. Add Your Products</strong><br>
              Upload your products with descriptions, prices, and images.
            </div>
            <div class="feature">
              <strong>3. Set Delivery Preferences</strong><br>
              Configure your delivery zones and transport costs.
            </div>
            <div class="feature">
              <strong>4. Start Selling</strong><br>
              Your products will be visible to thousands of buyers on Venda Shop Kenya!
            </div>

            <p>If you have any questions, please don't hesitate to contact our support team.</p>
          </div>
          <div class="footer">
            <p>&copy; 2024 Venda Shop Kenya. All rights reserved.</p>
          </div>
        </div>
      </body>
    </html>
  `;
}

export function deliveryPersonApprovalHtml(personData: {
  name: string;
  email: string;
}): string {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 5px; }
          .content { padding: 20px 0; }
          .feature { margin: 15px 0; padding: 15px; background: #f8f9fa; border-left: 4px solid #667eea; }
          .footer { text-align: center; color: #666; font-size: 12px; margin-top: 30px; border-top: 1px solid #eee; padding-top: 20px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Welcome to the Team! 🚚</h1>
            <p>Your delivery partner application has been approved!</p>
          </div>
          <div class="content">
            <p>Hi ${personData.name},</p>
            <p>Excellent news! Your application to become a delivery partner has been approved. You're now ready to start earning by delivering orders!</p>
            
            <h3>Getting Started:</h3>
            <div class="feature">
              <strong>1. Complete Your Profile</strong><br>
              Add your vehicle information and delivery zones.
            </div>
            <div class="feature">
              <strong>2. Download the App</strong><br>
              Get the Venda Shop Kenya delivery partner app to manage your deliveries.
            </div>
            <div class="feature">
              <strong>3. Accept Deliveries</strong><br>
              Start accepting delivery requests and earn money.
            </div>
            <div class="feature">
              <strong>4. Get Paid</strong><br>
              Earn competitive rates for every successful delivery.
            </div>

            <p>You'll receive notifications when orders are assigned to you. Make sure your location is enabled to receive assignments.</p>
            <p>If you have any questions, please contact our support team.</p>
          </div>
          <div class="footer">
            <p>&copy; 2024 Venda Shop Kenya. All rights reserved.</p>
          </div>
        </div>
      </body>
    </html>
  `;
}

export function sellerOrderNotificationHtml(orderData: {
  orderId: string;
  sellerName: string;
  customerName: string;
  items: Array<{ name: string; quantity: number; price: number }>;
  subtotal: number;
  transportCost: number;
  total: number;
  deliveryAddress: string;
  deliveryPhone: string;
  paymentMethod: string;
}): string {
  const itemsHtml = orderData.items
    .map(
      (item) => `
        <tr>
          <td style="padding: 10px; border-bottom: 1px solid #eee;">${item.name}</td>
          <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: center;">${item.quantity}</td>
          <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right;">KES ${item.price.toFixed(2)}</td>
          <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right;">KES ${(item.price * item.quantity).toFixed(2)}</td>
        </tr>
      `
    )
    .join("");

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 30px; text-align: center; border-radius: 5px; }
          .content { padding: 20px 0; }
          .order-box { background: #f8f9fa; padding: 20px; border-radius: 5px; margin: 20px 0; }
          .info-row { margin: 10px 0; }
          .label { font-weight: bold; color: #666; }
          table { width: 100%; border-collapse: collapse; margin: 20px 0; }
          th { background: #f8f9fa; padding: 10px; text-align: left; }
          .total-row { font-weight: bold; font-size: 18px; }
          .button { display: inline-block; background: #10b981; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; color: #666; font-size: 12px; margin-top: 30px; border-top: 1px solid #eee; padding-top: 20px; }
          .alert { background: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin: 20px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎉 New Order Received!</h1>
            <p style="margin: 0; font-size: 18px;">Order #${orderData.orderId}</p>
          </div>
          <div class="content">
            <p>Hi ${orderData.sellerName},</p>
            <p>Great news! You have received a new order. Please prepare the items for delivery.</p>
            
            <div class="alert">
              <strong>⚡ Action Required:</strong> Please prepare these items for pickup by the delivery person.
            </div>

            <div class="order-box">
              <h3 style="margin-top: 0;">Order Details</h3>
              <div class="info-row">
                <span class="label">Order ID:</span> ${orderData.orderId}
              </div>
              <div class="info-row">
                <span class="label">Customer:</span> ${orderData.customerName}
              </div>
              <div class="info-row">
                <span class="label">Payment Method:</span> ${orderData.paymentMethod}
              </div>
              <div class="info-row">
                <span class="label">Delivery Address:</span> ${orderData.deliveryAddress}
              </div>
              <div class="info-row">
                <span class="label">Delivery Phone:</span> ${orderData.deliveryPhone}
              </div>
            </div>

            <h3>Items Ordered</h3>
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th style="text-align: center;">Quantity</th>
                  <th style="text-align: right;">Price</th>
                  <th style="text-align: right;">Total</th>
                </tr>
              </thead>
              <tbody>
                ${itemsHtml}
              </tbody>
              <tfoot>
                <tr>
                  <td colspan="3" style="padding: 10px; text-align: right;">Subtotal:</td>
                  <td style="padding: 10px; text-align: right;">KES ${orderData.subtotal.toFixed(2)}</td>
                </tr>
                <tr>
                  <td colspan="3" style="padding: 10px; text-align: right;">Transport Cost:</td>
                  <td style="padding: 10px; text-align: right;">KES ${orderData.transportCost.toFixed(2)}</td>
                </tr>
                <tr class="total-row">
                  <td colspan="3" style="padding: 10px; text-align: right; border-top: 2px solid #333;">Total:</td>
                  <td style="padding: 10px; text-align: right; border-top: 2px solid #333;">KES ${orderData.total.toFixed(2)}</td>
                </tr>
              </tfoot>
            </table>

            <p><strong>Next Steps:</strong></p>
            <ol>
              <li>Prepare the items for delivery</li>
              <li>Wait for the delivery person to pick up</li>
              <li>Hand over the items to the delivery person</li>
            </ol>

            <p>You can view and manage this order in your seller dashboard.</p>
            <a href="https://www.vendachain.com/seller" class="button">View in Dashboard</a>
          </div>
          <div class="footer">
            <p>&copy; 2024 Vendachain. All rights reserved.</p>
            <p>Questions? Contact us at support@vendachain.com</p>
          </div>
        </div>
      </body>
    </html>
  `;
}

export function orderStatusUpdateHtml(updateData: {
  orderId: string;
  customerName: string;
  status: string;
  title: string;
  description: string;
}): string {
  const statusColors: Record<string, string> = {
    PENDING: "#f59e0b",
    CONFIRMED: "#3b82f6",
    PROCESSING: "#8b5cf6",
    SHIPPED: "#06b6d4",
    DELIVERED: "#10b981",
    CANCELLED: "#ef4444",
  };

  const statusColor = statusColors[updateData.status] || "#6b7280";

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 5px; }
          .content { padding: 20px 0; }
          .status-box { background: #f8f9fa; padding: 20px; border-radius: 5px; margin: 20px 0; border-left: 4px solid ${statusColor}; }
          .status-badge { display: inline-block; background: ${statusColor}; color: white; padding: 8px 16px; border-radius: 20px; font-weight: bold; margin: 10px 0; }
          .button { display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; color: #666; font-size: 12px; margin-top: 30px; border-top: 1px solid #eee; padding-top: 20px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>📦 Order Update</h1>
            <p style="margin: 0; font-size: 18px;">Order #${updateData.orderId}</p>
          </div>
          <div class="content">
            <p>Hi ${updateData.customerName},</p>
            <p>Your order status has been updated:</p>
            
            <div class="status-box">
              <h2 style="margin-top: 0;">${updateData.title}</h2>
              <span class="status-badge">${updateData.status}</span>
              <p style="margin-top: 15px;">${updateData.description}</p>
            </div>

            <p>You can track your order and view more details in your account.</p>
            <a href="https://www.vendachain.com/orders/${updateData.orderId}" class="button">Track Order</a>
          </div>
          <div class="footer">
            <p>&copy; 2024 Vendachain. All rights reserved.</p>
            <p>Questions? Contact us at support@vendachain.com</p>
          </div>
        </div>
      </body>
    </html>
  `;
}

export function deliveryAssignmentHtml(assignmentData: {
  deliveryPersonName: string;
  orderId: string;
  customerName: string;
  deliveryAddress: string;
  deliveryPhone: string;
  itemCount: number;
}): string {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #4169E1; color: white; padding: 20px; text-align: center; border-radius: 5px; }
          .content { padding: 20px 0; }
          .order-details { background: #f8f9fa; padding: 15px; border-radius: 5px; margin: 20px 0; }
          .detail-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #ddd; }
          .footer { text-align: center; color: #666; font-size: 12px; margin-top: 30px; border-top: 1px solid #eee; padding-top: 20px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>New Delivery Assignment 📦</h1>
          </div>
          <div class="content">
            <p>Hi ${assignmentData.deliveryPersonName},</p>
            <p>You have been assigned a new delivery order. Please review the details below:</p>
            
            <div class="order-details">
              <div class="detail-row">
                <strong>Order ID:</strong>
                <span>${assignmentData.orderId}</span>
              </div>
              <div class="detail-row">
                <strong>Customer Name:</strong>
                <span>${assignmentData.customerName}</span>
              </div>
              <div class="detail-row">
                <strong>Items:</strong>
                <span>${assignmentData.itemCount} item(s)</span>
              </div>
              <div class="detail-row">
                <strong>Delivery Address:</strong>
                <span>${assignmentData.deliveryAddress}</span>
              </div>
              <div class="detail-row">
                <strong>Customer Phone:</strong>
                <span>${assignmentData.deliveryPhone}</span>
              </div>
            </div>

            <p>Please pick up the order and deliver it to the customer. Update your delivery status in the app as you progress.</p>
            <p>Thank you for being part of the Venda Shop Kenya delivery network!</p>
          </div>
          <div class="footer">
            <p>&copy; 2024 Venda Shop Kenya. All rights reserved.</p>
          </div>
        </div>
      </body>
    </html>
  `;
}

export function adminCustomMessageHtml(subject: string, message: string): string {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #f8f9fa; padding: 20px; text-align: center; border-radius: 5px; }
          .content { padding: 20px 0; }
          .message { background: #f8f9fa; padding: 15px; border-left: 4px solid #667eea; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; color: #666; font-size: 12px; margin-top: 30px; border-top: 1px solid #eee; padding-top: 20px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>${subject}</h1>
          </div>
          <div class="content">
            <div class="message">
              ${message.split("\n").map((line) => `<p>${line}</p>`).join("")}
            </div>
          </div>
          <div class="footer">
            <p>&copy; 2024 Venda Shop Kenya. All rights reserved.</p>
          </div>
        </div>
      </body>
    </html>
  `;
}

export function fluuzInvoiceEmailHtml(
  invoiceNumber: string,
  customerName: string,
  total: string,
  currency: string,
  paymentDeadline: string,
  invoiceHtml: string
): string {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #00D084 0%, #00A86B 100%); padding: 30px; text-align: center; border-radius: 5px; color: white; }
          .content { padding: 20px 0; }
          .invoice-box { background: #f8f9fa; padding: 20px; border-radius: 5px; margin: 20px 0; border-left: 4px solid #00D084; }
          .warning-box { background: #fff9e6; border-left: 4px solid #ffc107; padding: 15px; margin: 20px 0; }
          .button { display: inline-block; background: #00D084; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; color: #666; font-size: 12px; margin-top: 30px; border-top: 1px solid #eee; padding-top: 20px; }
          .highlight { background: #ffeb3b; padding: 2px 6px; border-radius: 3px; font-weight: bold; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Invoice ${invoiceNumber}</h1>
            <p>Payment via Fluuz Bank Transfer</p>
          </div>
          <div class="content">
            <p>Dear ${customerName},</p>
            <p>Thank you for your order! Your invoice is ready and attached to this email.</p>
            
            <div class="invoice-box">
              <h3 style="margin-top: 0; color: #00D084;">Invoice Summary</h3>
              <p><strong>Invoice Number:</strong> ${invoiceNumber}</p>
              <p><strong>Total Amount:</strong> ${currency} ${total}</p>
              <p><strong>Payment Deadline:</strong> ${paymentDeadline}</p>
            </div>

            <div class="warning-box">
              <h3 style="margin-top: 0; color: #f57c00;">⚠️ Payment Instructions</h3>
              <p>Please complete your payment via bank transfer using the Fluuz bank details provided in the attached invoice.</p>
              <p><strong>IMPORTANT:</strong> Include the reference number <span class="highlight">${invoiceNumber}</span> in your bank transfer to ensure your payment is processed correctly.</p>
            </div>

            <h3>What happens next?</h3>
            <ol>
              <li>Complete the bank transfer using the details in the attached invoice</li>
              <li>Include the reference number <span class="highlight">${invoiceNumber}</span></li>
              <li>Your order will be processed once payment is confirmed</li>
              <li>You'll receive a confirmation email when your order ships</li>
            </ol>

            <p><strong>Payment must be received by ${paymentDeadline}.</strong> If payment is not received by this date, your order may be cancelled.</p>

            <p>If you have any questions or need assistance, please don't hesitate to contact us.</p>

            <p>Best regards,<br>
            <strong>Venda Shop Kenya Team</strong></p>
          </div>
          <div class="footer">
            <p>&copy; ${new Date().getFullYear()} Venda Shop Kenya. All rights reserved.</p>
            <p>Blessed House, Thika Road, Opposite Garden City Mall, Nairobi, Kenya</p>
          </div>
        </div>
      </body>
    </html>
  `;
}

export function passwordResetHtml(resetUrl: string): string {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #f8f9fa; padding: 20px; text-align: center; border-radius: 5px; }
          .content { padding: 20px 0; }
          .button { display: inline-block; background: #007bff; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .warning { background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 20px 0; border-radius: 5px; }
          .footer { text-align: center; color: #666; font-size: 12px; margin-top: 30px; border-top: 1px solid #eee; padding-top: 20px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Reset Your Password</h1>
          </div>
          <div class="content">
            <p>Hello,</p>
            <p>We received a request to reset your password for your Venda Shop Kenya account. Click the button below to create a new password:</p>
            <a href="${resetUrl}" class="button">Reset Password</a>
            <p>Or copy and paste this link in your browser:</p>
            <p style="word-break: break-all; color: #0066cc;">${resetUrl}</p>
            <div class="warning">
              <strong>⚠️ Security Notice:</strong><br>
              This link will expire in 1 hour for security reasons. If you didn't request a password reset, please ignore this email and your password will remain unchanged.
            </div>
            <p>If you continue to have problems, please contact our support team.</p>
          </div>
          <div class="footer">
            <p>&copy; 2024 Venda Shop Kenya. All rights reserved.</p>
          </div>
        </div>
      </body>
    </html>
  `;
}

export function abandonedCartHtml(cartData: {
  customerName: string;
  items: Array<{ name: string; price: number; image?: string }>;
  cartUrl: string;
  totalValue: number;
}): string {
  const itemsHtml = cartData.items
    .slice(0, 3)
    .map(
      (item) => `
        <div style="display: flex; align-items: center; padding: 15px; border-bottom: 1px solid #eee;">
          ${item.image ? `<img src="${item.image}" alt="${item.name}" style="width: 80px; height: 80px; object-fit: cover; border-radius: 5px; margin-right: 15px;">` : ''}
          <div style="flex: 1;">
            <div style="font-weight: bold; margin-bottom: 5px;">${item.name}</div>
            <div style="color: #667eea; font-weight: bold;">KES ${item.price.toLocaleString()}</div>
          </div>
        </div>
      `
    )
    .join("");

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 5px; }
          .content { padding: 20px 0; }
          .button { display: inline-block; background: #667eea; color: white; padding: 15px 40px; text-decoration: none; border-radius: 5px; margin: 20px 0; font-weight: bold; }
          .cart-items { background: #f8f9fa; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; color: #666; font-size: 12px; margin-top: 30px; border-top: 1px solid #eee; padding-top: 20px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🛒 You Left Items in Your Cart</h1>
          </div>
          <div class="content">
            <p>Hi ${cartData.customerName},</p>
            <p>We noticed you left some items in your cart. Don't worry, we've saved them for you!</p>
            
            <div class="cart-items">
              ${itemsHtml}
              ${cartData.items.length > 3 ? `<div style="padding: 15px; text-align: center; color: #666;">+ ${cartData.items.length - 3} more item(s)</div>` : ''}
            </div>

            <div style="text-align: center; padding: 20px; background: #f8f9fa; border-radius: 5px; margin: 20px 0;">
              <div style="font-size: 14px; color: #666; margin-bottom: 5px;">Cart Total</div>
              <div style="font-size: 24px; font-weight: bold; color: #667eea;">KES ${cartData.totalValue.toLocaleString()}</div>
            </div>

            <div style="text-align: center;">
              <a href="${cartData.cartUrl}" class="button">Complete Your Purchase</a>
            </div>

            <p style="text-align: center; color: #666; margin-top: 20px;">Hurry! Items in your cart are selling fast and may go out of stock.</p>
          </div>
          <div class="footer">
            <p>&copy; 2024 Venda Shop Kenya. All rights reserved.</p>
          </div>
        </div>
      </body>
    </html>
  `;
}

export function reEngagementHtml(userData: {
  name: string;
  lastVisit: string;
  recommendedProducts?: Array<{ name: string; price: number; image?: string; url: string }>;
}): string {
  const productsHtml = userData.recommendedProducts
    ? userData.recommendedProducts.slice(0, 3).map(
        (product) => `
          <div style="width: 30%; text-align: center; padding: 10px;">
            ${product.image ? `<img src="${product.image}" alt="${product.name}" style="width: 100%; height: 150px; object-fit: cover; border-radius: 5px; margin-bottom: 10px;">` : ''}
            <div style="font-weight: bold; margin-bottom: 5px; font-size: 14px;">${product.name}</div>
            <div style="color: #667eea; font-weight: bold; margin-bottom: 10px;">KES ${product.price.toLocaleString()}</div>
            <a href="${product.url}" style="display: inline-block; background: #667eea; color: white; padding: 8px 15px; text-decoration: none; border-radius: 5px; font-size: 12px;">View Product</a>
          </div>
        `
      ).join("")
    : "";

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 5px; }
          .content { padding: 20px 0; }
          .button { display: inline-block; background: #667eea; color: white; padding: 15px 40px; text-decoration: none; border-radius: 5px; margin: 20px 0; font-weight: bold; }
          .products { display: flex; justify-content: space-between; margin: 20px 0; }
          .footer { text-align: center; color: #666; font-size: 12px; margin-top: 30px; border-top: 1px solid #eee; padding-top: 20px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>We Miss You! 💙</h1>
          </div>
          <div class="content">
            <p>Hi ${userData.name},</p>
            <p>It's been a while since we last saw you (${userData.lastVisit}). We've missed having you around!</p>
            <p>A lot has happened since your last visit. We've added new products, improved our services, and we'd love to have you back.</p>
            
            ${userData.recommendedProducts ? `
              <h3 style="text-align: center; margin: 30px 0 20px;">Check Out These New Arrivals</h3>
              <div class="products">
                ${productsHtml}
              </div>
            ` : ''}

            <div style="text-align: center; margin: 30px 0;">
              <a href="${process.env.NEXT_PUBLIC_APP_URL || 'https://vendachain.com'}" class="button">Browse Products</a>
            </div>

            <p style="text-align: center; color: #666;">We're here whenever you're ready to shop again!</p>
          </div>
          <div class="footer">
            <p>&copy; 2024 Venda Shop Kenya. All rights reserved.</p>
          </div>
        </div>
      </body>
    </html>
  `;
}

export function productRecommendationsHtml(recommendationData: {
  customerName: string;
  products: Array<{ name: string; price: number; image?: string; url: string; description?: string }>;
  reason: string;
}): string {
  const productsHtml = recommendationData.products
    .map(
      (product) => `
        <div style="background: #f8f9fa; border-radius: 5px; padding: 15px; margin-bottom: 15px;">
          <div style="display: flex; align-items: center;">
            ${product.image ? `<img src="${product.image}" alt="${product.name}" style="width: 100px; height: 100px; object-fit: cover; border-radius: 5px; margin-right: 15px;">` : ''}
            <div style="flex: 1;">
              <div style="font-weight: bold; font-size: 16px; margin-bottom: 5px;">${product.name}</div>
              ${product.description ? `<div style="color: #666; font-size: 14px; margin-bottom: 8px;">${product.description}</div>` : ''}
              <div style="color: #667eea; font-weight: bold; font-size: 18px;">KES ${product.price.toLocaleString()}</div>
            </div>
          </div>
          <div style="text-align: right; margin-top: 10px;">
            <a href="${product.url}" style="display: inline-block; background: #667eea; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; font-size: 14px;">View Product</a>
          </div>
        </div>
      `
    )
    .join("");

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 5px; }
          .content { padding: 20px 0; }
          .footer { text-align: center; color: #666; font-size: 12px; margin-top: 30px; border-top: 1px solid #eee; padding-top: 20px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Products You Might Love ✨</h1>
          </div>
          <div class="content">
            <p>Hi ${recommendationData.customerName},</p>
            <p>${recommendationData.reason}</p>
            
            ${productsHtml}

            <p style="text-align: center; color: #666; margin-top: 30px;">Happy shopping!</p>
          </div>
          <div class="footer">
            <p>&copy; 2024 Venda Shop Kenya. All rights reserved.</p>
          </div>
        </div>
      </body>
    </html>
  `;
}

export function newsletterHtml(newsletterData: {
  title: string;
  sections: Array<{ heading: string; content: string; image?: string }>;
  ctaText?: string;
  ctaUrl?: string;
}): string {
  const sectionsHtml = newsletterData.sections
    .map(
      (section) => `
        <div style="margin: 30px 0;">
          ${section.image ? `<img src="${section.image}" alt="${section.heading}" style="width: 100%; height: 200px; object-fit: cover; border-radius: 5px; margin-bottom: 15px;">` : ''}
          <h2 style="color: #667eea; margin-bottom: 10px;">${section.heading}</h2>
          <p style="color: #666; line-height: 1.8;">${section.content}</p>
        </div>
      `
    )
    .join("");

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 5px; }
          .content { padding: 20px 0; }
          .button { display: inline-block; background: #667eea; color: white; padding: 15px 40px; text-decoration: none; border-radius: 5px; margin: 20px 0; font-weight: bold; }
          .footer { text-align: center; color: #666; font-size: 12px; margin-top: 30px; border-top: 1px solid #eee; padding-top: 20px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>${newsletterData.title}</h1>
          </div>
          <div class="content">
            ${sectionsHtml}
            
            ${newsletterData.ctaText && newsletterData.ctaUrl ? `
              <div style="text-align: center; margin: 40px 0;">
                <a href="${newsletterData.ctaUrl}" class="button">${newsletterData.ctaText}</a>
              </div>
            ` : ''}
          </div>
          <div class="footer">
            <p>&copy; 2024 Venda Shop Kenya. All rights reserved.</p>
            <p style="margin-top: 10px;"><a href="#" style="color: #666; text-decoration: none;">Unsubscribe</a></p>
          </div>
        </div>
      </body>
    </html>
  `;
}

export function promotionalOfferHtml(promoData: {
  title: string;
  description: string;
  discountPercentage?: number;
  promoCode?: string;
  expiryDate: string;
  ctaText: string;
  ctaUrl: string;
  image?: string;
}): string {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #FF6B6B 0%, #FF8E53 100%); color: white; padding: 40px; text-align: center; border-radius: 5px; }
          .content { padding: 20px 0; }
          .button { display: inline-block; background: #FF6B6B; color: white; padding: 15px 40px; text-decoration: none; border-radius: 5px; margin: 20px 0; font-weight: bold; }
          .promo-code { background: #fff3cd; border: 2px dashed #FF6B6B; padding: 20px; text-align: center; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; color: #666; font-size: 12px; margin-top: 30px; border-top: 1px solid #eee; padding-top: 20px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            ${promoData.discountPercentage ? `<div style="font-size: 48px; font-weight: bold; margin-bottom: 10px;">${promoData.discountPercentage}% OFF</div>` : ''}
            <h1>${promoData.title}</h1>
          </div>
          <div class="content">
            ${promoData.image ? `<img src="${promoData.image}" alt="${promoData.title}" style="width: 100%; height: 250px; object-fit: cover; border-radius: 5px; margin-bottom: 20px;">` : ''}
            
            <p style="font-size: 16px; text-align: center;">${promoData.description}</p>
            
            ${promoData.promoCode ? `
              <div class="promo-code">
                <div style="font-size: 14px; color: #666; margin-bottom: 5px;">Use Promo Code:</div>
                <div style="font-size: 24px; font-weight: bold; color: #FF6B6B; letter-spacing: 2px;">${promoData.promoCode}</div>
              </div>
            ` : ''}

            <div style="text-align: center; margin: 30px 0;">
              <a href="${promoData.ctaUrl}" class="button">${promoData.ctaText}</a>
            </div>

            <div style="background: #f8f9fa; padding: 15px; border-radius: 5px; text-align: center;">
              <strong>⏰ Offer expires:</strong> ${promoData.expiryDate}
            </div>
          </div>
          <div class="footer">
            <p>&copy; 2024 Venda Shop Kenya. All rights reserved.</p>
          </div>
        </div>
      </body>
    </html>
  `;
}

export function newProductLaunchHtml(productData: {
  productName: string;
  description: string;
  price: number;
  features: string[];
  image?: string;
  productUrl: string;
}): string {
  const featuresHtml = productData.features
    .map((feature) => `<li style="margin-bottom: 8px;">✓ ${feature}</li>`)
    .join("");

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 40px; text-align: center; border-radius: 5px; }
          .content { padding: 20px 0; }
          .button { display: inline-block; background: #667eea; color: white; padding: 15px 40px; text-decoration: none; border-radius: 5px; margin: 20px 0; font-weight: bold; }
          .footer { text-align: center; color: #666; font-size: 12px; margin-top: 30px; border-top: 1px solid #eee; padding-top: 20px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div style="font-size: 14px; margin-bottom: 10px;">🎉 NEW ARRIVAL</div>
            <h1>${productData.productName}</h1>
          </div>
          <div class="content">
            ${productData.image ? `<img src="${productData.image}" alt="${productData.productName}" style="width: 100%; height: 300px; object-fit: cover; border-radius: 5px; margin-bottom: 20px;">` : ''}
            
            <p style="font-size: 16px; color: #666; text-align: center; margin-bottom: 20px;">${productData.description}</p>

            <div style="text-align: center; margin: 30px 0;">
              <div style="font-size: 14px; color: #666; margin-bottom: 5px;">Starting at</div>
              <div style="font-size: 36px; font-weight: bold; color: #667eea;">KES ${productData.price.toLocaleString()}</div>
            </div>

            <div style="background: #f8f9fa; padding: 20px; border-radius: 5px; margin: 20px 0;">
              <h3 style="margin-top: 0;">Key Features:</h3>
              <ul style="list-style: none; padding: 0;">
                ${featuresHtml}
              </ul>
            </div>

            <div style="text-align: center;">
              <a href="${productData.productUrl}" class="button">Shop Now</a>
            </div>
          </div>
          <div class="footer">
            <p>&copy; 2024 Venda Shop Kenya. All rights reserved.</p>
          </div>
        </div>
      </body>
    </html>
  `;
}

export function birthdayEmailHtml(userData: {
  name: string;
  discountCode?: string;
  discountPercentage?: number;
}): string {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #FF6B6B 0%, #FF8E53 100%); color: white; padding: 40px; text-align: center; border-radius: 5px; }
          .content { padding: 20px 0; }
          .button { display: inline-block; background: #FF6B6B; color: white; padding: 15px 40px; text-decoration: none; border-radius: 5px; margin: 20px 0; font-weight: bold; }
          .gift-box { background: #fff3cd; border: 2px solid #FF6B6B; padding: 25px; text-align: center; border-radius: 10px; margin: 20px 0; }
          .footer { text-align: center; color: #666; font-size: 12px; margin-top: 30px; border-top: 1px solid #eee; padding-top: 20px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div style="font-size: 48px; margin-bottom: 10px;">🎂</div>
            <h1>Happy Birthday, ${userData.name}!</h1>
          </div>
          <div class="content">
            <p style="font-size: 18px; text-align: center;">Wishing you a wonderful day filled with joy and happiness!</p>
            
            ${userData.discountCode && userData.discountPercentage ? `
              <div class="gift-box">
                <div style="font-size: 16px; margin-bottom: 10px;">🎁 Here's a special birthday gift for you!</div>
                <div style="font-size: 32px; font-weight: bold; color: #FF6B6B; margin: 15px 0;">${userData.discountPercentage}% OFF</div>
                <div style="font-size: 14px; color: #666; margin-bottom: 5px;">Use code:</div>
                <div style="font-size: 24px; font-weight: bold; color: #FF6B6B; letter-spacing: 2px;">${userData.discountCode}</div>
                <div style="font-size: 12px; color: #666; margin-top: 10px;">Valid for 7 days</div>
              </div>
            ` : ''}

            <div style="text-align: center; margin: 30px 0;">
              <a href="${process.env.NEXT_PUBLIC_APP_URL || 'https://vendachain.com'}" class="button">Start Shopping</a>
            </div>

            <p style="text-align: center; color: #666;">Thank you for being a valued member of the Venda Shop Kenya family!</p>
          </div>
          <div class="footer">
            <p>&copy; 2024 Venda Shop Kenya. All rights reserved.</p>
          </div>
        </div>
      </body>
    </html>
  `;
}

export function loginAlertHtml(alertData: {
  name: string;
  device: string;
  location: string;
  ipAddress: string;
  timestamp: string;
}): string {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #f8f9fa; padding: 20px; text-align: center; border-radius: 5px; }
          .content { padding: 20px 0; }
          .alert-box { background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 20px 0; border-radius: 5px; }
          .details { background: #f8f9fa; padding: 15px; border-radius: 5px; margin: 20px 0; }
          .button { display: inline-block; background: #dc3545; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; color: #666; font-size: 12px; margin-top: 30px; border-top: 1px solid #eee; padding-top: 20px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🔐 New Login Detected</h1>
          </div>
          <div class="content">
            <p>Hi ${alertData.name},</p>
            <p>We detected a new login to your Vendachain account. If this was you, you can safely ignore this email.</p>
            
            <div class="details">
              <div style="margin-bottom: 10px;"><strong>Device:</strong> ${alertData.device}</div>
              <div style="margin-bottom: 10px;"><strong>Location:</strong> ${alertData.location}</div>
              <div style="margin-bottom: 10px;"><strong>IP Address:</strong> ${alertData.ipAddress}</div>
              <div><strong>Time:</strong> ${alertData.timestamp}</div>
            </div>

            <div class="alert-box">
              <strong>⚠️ Didn't recognize this login?</strong><br>
              If you didn't log in from this device, your account may have been compromised. Please secure your account immediately.
            </div>

            <div style="text-align: center;">
              <a href="${process.env.NEXT_PUBLIC_APP_URL}/reset-password" class="button">Secure My Account</a>
            </div>
          </div>
          <div class="footer">
            <p>&copy; 2024 Venda Shop Kenya. All rights reserved.</p>
          </div>
        </div>
      </body>
    </html>
  `;
}

export function paymentConfirmationHtml(paymentData: {
  customerName: string;
  amount: number;
  paymentMethod: string;
  transactionId: string;
  orderId: string;
  timestamp: string;
}): string {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #28a745; color: white; padding: 30px; text-align: center; border-radius: 5px; }
          .content { padding: 20px 0; }
          .details { background: #f8f9fa; padding: 20px; border-radius: 5px; margin: 20px 0; }
          .detail-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #ddd; }
          .footer { text-align: center; color: #666; font-size: 12px; margin-top: 30px; border-top: 1px solid #eee; padding-top: 20px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div style="font-size: 48px; margin-bottom: 10px;">✓</div>
            <h1>Payment Successful!</h1>
          </div>
          <div class="content">
            <p>Hi ${paymentData.customerName},</p>
            <p>Your payment has been successfully processed. Thank you for your purchase!</p>
            
            <div class="details">
              <div class="detail-row">
                <strong>Amount Paid:</strong>
                <span style="font-size: 20px; font-weight: bold; color: #28a745;">KES ${paymentData.amount.toLocaleString()}</span>
              </div>
              <div class="detail-row">
                <strong>Payment Method:</strong>
                <span>${paymentData.paymentMethod}</span>
              </div>
              <div class="detail-row">
                <strong>Transaction ID:</strong>
                <span>${paymentData.transactionId}</span>
              </div>
              <div class="detail-row">
                <strong>Order ID:</strong>
                <span>${paymentData.orderId}</span>
              </div>
              <div class="detail-row" style="border-bottom: none;">
                <strong>Date & Time:</strong>
                <span>${paymentData.timestamp}</span>
              </div>
            </div>

            <p>A receipt has been sent to your email. You can also view your order details in your account dashboard.</p>
          </div>
          <div class="footer">
            <p>&copy; 2024 Venda Shop Kenya. All rights reserved.</p>
          </div>
        </div>
      </body>
    </html>
  `;
}

export function paymentFailedHtml(failureData: {
  customerName: string;
  amount: number;
  orderId: string;
  reason: string;
  retryUrl: string;
}): string {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #dc3545; color: white; padding: 30px; text-align: center; border-radius: 5px; }
          .content { padding: 20px 0; }
          .button { display: inline-block; background: #667eea; color: white; padding: 15px 40px; text-decoration: none; border-radius: 5px; margin: 20px 0; font-weight: bold; }
          .error-box { background: #f8d7da; border-left: 4px solid #dc3545; padding: 15px; margin: 20px 0; border-radius: 5px; }
          .footer { text-align: center; color: #666; font-size: 12px; margin-top: 30px; border-top: 1px solid #eee; padding-top: 20px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div style="font-size: 48px; margin-bottom: 10px;">✗</div>
            <h1>Payment Failed</h1>
          </div>
          <div class="content">
            <p>Hi ${failureData.customerName},</p>
            <p>Unfortunately, your payment for order <strong>${failureData.orderId}</strong> could not be processed.</p>
            
            <div class="error-box">
              <strong>Reason:</strong> ${failureData.reason}
            </div>

            <div style="background: #f8f9fa; padding: 15px; border-radius: 5px; margin: 20px 0;">
              <div style="font-size: 14px; color: #666; margin-bottom: 5px;">Amount:</div>
              <div style="font-size: 24px; font-weight: bold;">KES ${failureData.amount.toLocaleString()}</div>
            </div>

            <p>Please check your payment details and try again. Your order is still reserved for you.</p>

            <div style="text-align: center;">
              <a href="${failureData.retryUrl}" class="button">Retry Payment</a>
            </div>

            <p style="color: #666; font-size: 14px;">If you continue to experience issues, please contact our support team for assistance.</p>
          </div>
          <div class="footer">
            <p>&copy; 2024 Venda Shop Kenya. All rights reserved.</p>
          </div>
        </div>
      </body>
    </html>
  `;
}

export function subscriptionRenewalHtml(subscriptionData: {
  customerName: string;
  planName: string;
  renewalDate: string;
  amount: number;
  paymentMethod: string;
}): string {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #f8f9fa; padding: 20px; text-align: center; border-radius: 5px; }
          .content { padding: 20px 0; }
          .info-box { background: #d1ecf1; border-left: 4px solid #0c5460; padding: 15px; margin: 20px 0; border-radius: 5px; }
          .footer { text-align: center; color: #666; font-size: 12px; margin-top: 30px; border-top: 1px solid #eee; padding-top: 20px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Subscription Renewal Reminder</h1>
          </div>
          <div class="content">
            <p>Hi ${subscriptionData.customerName},</p>
            <p>This is a friendly reminder that your <strong>${subscriptionData.planName}</strong> subscription will automatically renew soon.</p>
            
            <div class="info-box">
              <div style="margin-bottom: 10px;"><strong>Renewal Date:</strong> ${subscriptionData.renewalDate}</div>
              <div style="margin-bottom: 10px;"><strong>Amount:</strong> KES ${subscriptionData.amount.toLocaleString()}</div>
              <div><strong>Payment Method:</strong> ${subscriptionData.paymentMethod}</div>
            </div>

            <p>Your subscription will continue uninterrupted. If you wish to make any changes or cancel, please do so before the renewal date.</p>
            <p>Thank you for being a valued subscriber!</p>
          </div>
          <div class="footer">
            <p>&copy; 2024 Venda Shop Kenya. All rights reserved.</p>
          </div>
        </div>
      </body>
    </html>
  `;
}

export function accountExpirationWarningHtml(warningData: {
  name: string;
  expiryDate: string;
  daysRemaining: number;
  renewUrl: string;
}): string {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #ffc107; color: #333; padding: 30px; text-align: center; border-radius: 5px; }
          .content { padding: 20px 0; }
          .button { display: inline-block; background: #667eea; color: white; padding: 15px 40px; text-decoration: none; border-radius: 5px; margin: 20px 0; font-weight: bold; }
          .warning-box { background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 20px 0; border-radius: 5px; }
          .footer { text-align: center; color: #666; font-size: 12px; margin-top: 30px; border-top: 1px solid #eee; padding-top: 20px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div style="font-size: 48px; margin-bottom: 10px;">⚠️</div>
            <h1>Account Expiration Warning</h1>
          </div>
          <div class="content">
            <p>Hi ${warningData.name},</p>
            <p>Your account will expire in <strong>${warningData.daysRemaining} day(s)</strong>.</p>
            
            <div class="warning-box">
              <strong>Expiry Date:</strong> ${warningData.expiryDate}<br>
              After this date, you will lose access to your account and all associated data.
            </div>

            <p>To continue enjoying our services, please renew your account before it expires.</p>

            <div style="text-align: center;">
              <a href="${warningData.renewUrl}" class="button">Renew Now</a>
            </div>

            <p style="color: #666; font-size: 14px;">If you have any questions, please contact our support team.</p>
          </div>
          <div class="footer">
            <p>&copy; 2024 Venda Shop Kenya. All rights reserved.</p>
          </div>
        </div>
      </body>
    </html>
  `;
}

export function invoiceReminderHtml(invoiceData: {
  customerName: string;
  invoiceNumber: string;
  amount: number;
  dueDate: string;
  daysOverdue?: number;
  paymentUrl: string;
}): string {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #f8f9fa; padding: 20px; text-align: center; border-radius: 5px; }
          .content { padding: 20px 0; }
          .button { display: inline-block; background: #667eea; color: white; padding: 15px 40px; text-decoration: none; border-radius: 5px; margin: 20px 0; font-weight: bold; }
          .invoice-details { background: #f8f9fa; padding: 20px; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; color: #666; font-size: 12px; margin-top: 30px; border-top: 1px solid #eee; padding-top: 20px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Invoice Reminder</h1>
          </div>
          <div class="content">
            <p>Hi ${invoiceData.customerName},</p>
            <p>${invoiceData.daysOverdue ? `Your invoice is <strong>${invoiceData.daysOverdue} day(s) overdue</strong>. Please make payment as soon as possible to avoid service interruption.` : 'This is a reminder about your upcoming invoice payment.'}</p>
            
            <div class="invoice-details">
              <div style="margin-bottom: 10px;"><strong>Invoice Number:</strong> ${invoiceData.invoiceNumber}</div>
              <div style="margin-bottom: 10px;"><strong>Amount Due:</strong> <span style="font-size: 24px; font-weight: bold; color: #667eea;">KES ${invoiceData.amount.toLocaleString()}</span></div>
              <div><strong>Due Date:</strong> ${invoiceData.dueDate}</div>
            </div>

            <div style="text-align: center;">
              <a href="${invoiceData.paymentUrl}" class="button">Pay Now</a>
            </div>

            <p style="color: #666; font-size: 14px;">If you've already made this payment, please disregard this reminder. If you have any questions, please contact our billing department.</p>
          </div>
          <div class="footer">
            <p>&copy; 2024 Venda Shop Kenya. All rights reserved.</p>
          </div>
        </div>
      </body>
    </html>
  `;
}

export function weeklyPayoutReminderHtml(payoutData: {
  adminName: string;
  totalPending: number;
  totalAmount: number;
  sellerCount: number;
  deliveryPartnerCount: number;
  payoutsUrl: string;
}): string {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .button { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; font-weight: bold; margin: 20px 0; }
          .stats-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin: 20px 0; }
          .stat-card { background: white; padding: 20px; border-radius: 8px; border-left: 4px solid #667eea; }
          .stat-value { font-size: 28px; font-weight: bold; color: #667eea; }
          .stat-label { font-size: 14px; color: #666; margin-top: 5px; }
          .alert-box { background: #fff3cd; border: 1px solid #ffc107; border-radius: 5px; padding: 15px; margin: 20px 0; }
          .footer { text-align: center; color: #666; font-size: 12px; margin-top: 30px; border-top: 1px solid #eee; padding-top: 20px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>⏰ Weekly Payout Reminder</h1>
          </div>
          <div class="content">
            <p>Hi ${payoutData.adminName},</p>
            <p>This is your weekly reminder to process payouts for sellers and delivery partners.</p>

            <div class="alert-box">
              <strong>📊 Payout Summary</strong>
            </div>

            <div class="stats-grid">
              <div class="stat-card">
                <div class="stat-value">${payoutData.totalPending}</div>
                <div class="stat-label">Pending Payouts</div>
              </div>
              <div class="stat-card">
                <div class="stat-value">KES ${payoutData.totalAmount.toLocaleString()}</div>
                <div class="stat-label">Total Amount</div>
              </div>
              <div class="stat-card">
                <div class="stat-value">${payoutData.sellerCount}</div>
                <div class="stat-label">Sellers</div>
              </div>
              <div class="stat-card">
                <div class="stat-value">${payoutData.deliveryPartnerCount}</div>
                <div class="stat-label">Delivery Partners</div>
              </div>
            </div>

            <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <h3 style="margin-top: 0;">📝 Action Required:</h3>
              <ol style="padding-left: 20px;">
                <li>Review all pending payouts in the admin dashboard</li>
                <li>Process payments via M-Pesa Business Platform</li>
                <li>Mark each payout as completed in the system</li>
              </ol>
            </div>

            <div style="text-align: center;">
              <a href="${payoutData.payoutsUrl}" class="button">View Pending Payouts</a>
            </div>

            <p style="color: #666; font-size: 14px; margin-top: 30px;">
              <strong>💡 Tip:</strong> Process payouts promptly to maintain good relationships with your sellers and delivery partners.
            </p>
          </div>
          <div class="footer">
            <p>&copy; 2024 Venda Shop Kenya. All rights reserved.</p>
          </div>
        </div>
      </body>
    </html>
  `;
}

export function otpEmailHtml(otpData: {
  name?: string;
  otp: string;
  expiryMinutes: number;
}): string {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 5px; }
          .content { padding: 20px 0; }
          .otp-box { background: #f8f9fa; border: 3px solid #667eea; padding: 30px; text-align: center; border-radius: 10px; margin: 30px 0; }
          .otp-code { font-size: 48px; font-weight: bold; letter-spacing: 10px; color: #667eea; font-family: 'Courier New', monospace; margin: 20px 0; }
          .warning { background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 20px 0; border-radius: 5px; }
          .footer { text-align: center; color: #666; font-size: 12px; margin-top: 30px; border-top: 1px solid #eee; padding-top: 20px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div style="font-size: 48px; margin-bottom: 10px;">🔐</div>
            <h1>Your Login Code</h1>
          </div>
          <div class="content">
            <p>${otpData.name ? `Hi ${otpData.name},` : 'Hello,'}</p>
            <p>Use the following One-Time Password (OTP) to complete your login to Vendachain:</p>
            
            <div class="otp-box">
              <div style="font-size: 14px; color: #666; margin-bottom: 10px;">Your OTP Code</div>
              <div class="otp-code">${otpData.otp}</div>
              <div style="font-size: 12px; color: #666; margin-top: 10px;">Valid for ${otpData.expiryMinutes} minutes</div>
            </div>

            <div class="warning">
              <strong>⚠️ Security Notice:</strong><br>
              • This code will expire in ${otpData.expiryMinutes} minutes<br>
              • Never share this code with anyone<br>
              • Venda Shop Kenya will never ask for your OTP via phone or email<br>
              • If you didn't request this code, please ignore this email
            </div>

            <p style="text-align: center; color: #666; margin-top: 30px;">Having trouble logging in? Contact our support team for assistance.</p>
          </div>
          <div class="footer">
            <p>&copy; 2024 Venda Shop Kenya. All rights reserved.</p>
          </div>
        </div>
      </body>
    </html>
  `;
}
