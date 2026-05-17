import { resend, requireEnv } from "./resend";

interface EmailOptions {
  to: string | string[];
  subject: string;
  html: string;
  from?: string;
}

/**
 * Send an email using Resend
 */
export async function sendEmail(options: EmailOptions): Promise<void> {
  try {
    const from = options.from || requireEnv("EMAIL_FROM");
    const toArray = Array.isArray(options.to) ? options.to : [options.to];

    await resend.emails.send({
      from,
      to: toArray,
      subject: options.subject,
      html: options.html,
    });

    console.log(`Email sent to ${toArray.join(", ")} with subject: ${options.subject}`);
  } catch (error) {
    console.error("Failed to send email:", error);
    // Don't throw - email failures shouldn't break the main flow
  }
}

/**
 * Send order confirmation email to customer
 */
export async function sendOrderConfirmationEmail(
  customerEmail: string,
  orderData: {
    orderId: string;
    customerName: string;
    items: Array<{ name: string; quantity: number; price: number }>;
    subtotal: number;
    transportCost: number;
    total: number;
    deliveryAddress: string;
    deliveryPhone: string;
  }
): Promise<void> {
  const { orderConfirmationHtml } = await import("./emailTemplates");
  
  await sendEmail({
    to: customerEmail,
    subject: `Order Confirmation - ${orderData.orderId}`,
    html: orderConfirmationHtml(orderData),
  });
}

/**
 * Send order status update email to customer
 */
export async function sendOrderStatusUpdateEmail(
  customerEmail: string,
  updateData: {
    orderId: string;
    customerName: string;
    status: string;
    title: string;
    description: string;
  }
): Promise<void> {
  const { orderStatusUpdateHtml } = await import("./emailTemplates");
  
  await sendEmail({
    to: customerEmail,
    subject: `Order Update: ${updateData.title}`,
    html: orderStatusUpdateHtml(updateData),
  });
}

/**
 * Send seller approval email
 */
export async function sendSellerApprovalEmail(
  sellerEmail: string,
  sellerData: {
    name: string;
    email: string;
  }
): Promise<void> {
  const { sellerApprovalHtml } = await import("./emailTemplates");
  
  await sendEmail({
    to: sellerEmail,
    subject: "Your Seller Account Has Been Approved! 🎉",
    html: sellerApprovalHtml(sellerData),
  });
}

/**
 * Send seller rejection email
 */
export async function sendSellerRejectionEmail(
  sellerEmail: string,
  sellerName: string
): Promise<void> {
  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #f8f9fa; padding: 20px; text-align: center; border-radius: 5px; }
          .content { padding: 20px 0; }
          .footer { text-align: center; color: #666; font-size: 12px; margin-top: 30px; border-top: 1px solid #eee; padding-top: 20px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Application Status Update</h1>
          </div>
          <div class="content">
            <p>Hi ${sellerName},</p>
            <p>Thank you for your interest in becoming a seller on Vendachain. Unfortunately, your application has been rejected at this time.</p>
            <p>This may be due to incomplete information or not meeting current requirements. You're welcome to reapply in the future.</p>
            <p>If you have any questions, please contact our support team.</p>
          </div>
          <div class="footer">
            <p>&copy; 2024 Vendachain. All rights reserved.</p>
          </div>
        </div>
      </body>
    </html>
  `;

  await sendEmail({
    to: sellerEmail,
    subject: "Seller Application Status",
    html,
  });
}

/**
 * Send delivery person approval email
 */
export async function sendDeliveryPersonApprovalEmail(
  personEmail: string,
  personData: {
    name: string;
    email: string;
  }
): Promise<void> {
  const { deliveryPersonApprovalHtml } = await import("./emailTemplates");
  
  await sendEmail({
    to: personEmail,
    subject: "Your Delivery Partner Application Has Been Approved! 🚚",
    html: deliveryPersonApprovalHtml(personData),
  });
}

/**
 * Send delivery person rejection email
 */
export async function sendDeliveryPersonRejectionEmail(
  personEmail: string,
  personName: string
): Promise<void> {
  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #f8f9fa; padding: 20px; text-align: center; border-radius: 5px; }
          .content { padding: 20px 0; }
          .footer { text-align: center; color: #666; font-size: 12px; margin-top: 30px; border-top: 1px solid #eee; padding-top: 20px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Application Status Update</h1>
          </div>
          <div class="content">
            <p>Hi ${personName},</p>
            <p>Thank you for your interest in becoming a delivery partner with Vendachain. Unfortunately, your application has been rejected at this time.</p>
            <p>This may be due to incomplete information or not meeting current requirements. You're welcome to reapply in the future.</p>
            <p>If you have any questions, please contact our support team.</p>
          </div>
          <div class="footer">
            <p>&copy; 2024 Vendachain. All rights reserved.</p>
          </div>
        </div>
      </body>
    </html>
  `;

  await sendEmail({
    to: personEmail,
    subject: "Delivery Partner Application Status",
    html,
  });
}

/**
 * Send delivery assignment email to delivery person
 */
export async function sendDeliveryAssignmentEmail(
  deliveryPersonEmail: string,
  assignmentData: {
    deliveryPersonName: string;
    orderId: string;
    customerName: string;
    deliveryAddress: string;
    deliveryPhone: string;
    itemCount: number;
  }
): Promise<void> {
  const { deliveryAssignmentHtml } = await import("./emailTemplates");
  
  await sendEmail({
    to: deliveryPersonEmail,
    subject: `New Delivery Assignment - ${assignmentData.orderId}`,
    html: deliveryAssignmentHtml(assignmentData),
  });
}

/**
 * Send new order notification email to seller
 */
export async function sendSellerOrderNotificationEmail(
  sellerEmail: string,
  orderData: {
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
  }
): Promise<void> {
  const { sellerOrderNotificationHtml } = await import("./emailTemplates");
  
  await sendEmail({
    to: sellerEmail,
    subject: `🎉 New Order Received - ${orderData.orderId}`,
    html: sellerOrderNotificationHtml(orderData),
  });
}
