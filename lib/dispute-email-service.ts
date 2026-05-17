import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

interface DisputeEmailInput {
  type: 
    | 'DISPUTE_CREATED'
    | 'VENDOR_DISPUTE_NOTIFICATION'
    | 'DISPUTE_STATUS_UPDATED'
    | 'ADMIN_MESSAGE'
    | 'DISPUTE_RESOLVED'
    | 'DISPUTE_ESCALATED';
  dispute: any;
  recipient: any;
  message?: string;
}

export async function sendDisputeEmail(input: DisputeEmailInput) {
  const { type, dispute, recipient, message } = input;

  let subject = '';
  let htmlContent = '';

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://vendashop.co.ke';
  const disputeUrl = `${baseUrl}/orders/${dispute.orderId}?tab=disputes`;

  switch (type) {
    case 'DISPUTE_CREATED':
      subject = `Dispute Filed - Order #${dispute.orderId.slice(0, 8)}`;
      htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #10b981; color: white; padding: 20px; text-align: center; }
            .content { padding: 20px; background-color: #f9fafb; }
            .button { display: inline-block; padding: 12px 24px; background-color: #10b981; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
            .footer { padding: 20px; text-align: center; font-size: 12px; color: #666; }
            .info-box { background-color: white; padding: 15px; margin: 15px 0; border-left: 4px solid #10b981; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Dispute Filed Successfully</h1>
            </div>
            <div class="content">
              <p>Dear ${recipient.name},</p>
              <p>Your dispute has been filed successfully for Order #${dispute.orderId.slice(0, 8)}.</p>
              
              <div class="info-box">
                <h3>Dispute Details</h3>
                <p><strong>Category:</strong> ${dispute.category.replace(/_/g, ' ')}</p>
                <p><strong>Description:</strong> ${dispute.description}</p>
                <p><strong>Desired Resolution:</strong> ${dispute.desiredResolution}</p>
                <p><strong>Status:</strong> Pending Vendor Response</p>
              </div>

              <h3>What Happens Next?</h3>
              <ol>
                <li>The vendor has 24-48 hours to respond to your dispute</li>
                <li>If the vendor doesn't respond or you're not satisfied, you can escalate to Venda Shop support</li>
                <li>Our team will investigate and provide a resolution within 7 business days</li>
              </ol>

              <a href="${disputeUrl}" class="button">View Dispute Details</a>

              <p><strong>Important:</strong> Please check your email regularly for updates on your dispute.</p>
            </div>
            <div class="footer">
              <p>Venda Sales Limited<br>
              Blessed House, Thika Road, Opposite Garden City Mall, Nairobi<br>
              Email: vendas@vendachain.com | Phone: +254 706 242 439<br>
              WhatsApp: +254 716 212 152</p>
            </div>
          </div>
        </body>
        </html>
      `;
      break;

    case 'VENDOR_DISPUTE_NOTIFICATION':
      subject = `Action Required: Dispute Filed - Order #${dispute.orderId.slice(0, 8)}`;
      htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #ef4444; color: white; padding: 20px; text-align: center; }
            .content { padding: 20px; background-color: #f9fafb; }
            .button { display: inline-block; padding: 12px 24px; background-color: #ef4444; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
            .footer { padding: 20px; text-align: center; font-size: 12px; color: #666; }
            .warning-box { background-color: #fef2f2; padding: 15px; margin: 15px 0; border-left: 4px solid #ef4444; }
            .info-box { background-color: white; padding: 15px; margin: 15px 0; border-left: 4px solid #3b82f6; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>⚠️ Dispute Filed Against Your Order</h1>
            </div>
            <div class="content">
              <p>Dear ${recipient.name},</p>
              
              <div class="warning-box">
                <p><strong>Action Required:</strong> A customer has filed a dispute for Order #${dispute.orderId.slice(0, 8)}. You must respond within 24-48 hours.</p>
              </div>

              <div class="info-box">
                <h3>Dispute Details</h3>
                <p><strong>Category:</strong> ${dispute.category.replace(/_/g, ' ')}</p>
                <p><strong>Customer Complaint:</strong> ${dispute.description}</p>
                <p><strong>Desired Resolution:</strong> ${dispute.desiredResolution}</p>
              </div>

              <h3>Required Actions:</h3>
              <ol>
                <li>Review the customer's complaint carefully</li>
                <li>Gather any relevant evidence (photos, receipts, communication history)</li>
                <li>Respond to the dispute within 24-48 hours</li>
                <li>Propose a fair resolution to the customer</li>
              </ol>

              <a href="${disputeUrl}" class="button">Respond to Dispute</a>

              <div class="warning-box">
                <p><strong>Important:</strong> Failure to respond within 48 hours may result in the dispute being escalated to Venda Shop support, which could affect your seller rating and account standing.</p>
              </div>
            </div>
            <div class="footer">
              <p>Venda Sales Limited<br>
              Email: vendas@vendachain.com | Phone: +254 706 242 439</p>
            </div>
          </div>
        </body>
        </html>
      `;
      break;

    case 'DISPUTE_STATUS_UPDATED':
      subject = `Dispute Update - Order #${dispute.orderId.slice(0, 8)}`;
      htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #3b82f6; color: white; padding: 20px; text-align: center; }
            .content { padding: 20px; background-color: #f9fafb; }
            .button { display: inline-block; padding: 12px 24px; background-color: #3b82f6; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
            .footer { padding: 20px; text-align: center; font-size: 12px; color: #666; }
            .info-box { background-color: white; padding: 15px; margin: 15px 0; border-left: 4px solid #3b82f6; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Dispute Status Updated</h1>
            </div>
            <div class="content">
              <p>Dear ${recipient.name},</p>
              <p>The status of your dispute for Order #${dispute.orderId.slice(0, 8)} has been updated.</p>
              
              <div class="info-box">
                <h3>Current Status</h3>
                <p><strong>Status:</strong> ${dispute.status.replace(/_/g, ' ')}</p>
                ${dispute.resolution ? `<p><strong>Resolution:</strong> ${dispute.resolution}</p>` : ''}
                ${dispute.refundAmount ? `<p><strong>Refund Amount:</strong> KES ${dispute.refundAmount.toLocaleString()}</p>` : ''}
              </div>

              <a href="${disputeUrl}" class="button">View Full Details</a>

              <p>If you have any questions or concerns, please don't hesitate to contact our support team.</p>
            </div>
            <div class="footer">
              <p>Venda Sales Limited<br>
              Email: vendas@vendachain.com | Phone: +254 706 242 439<br>
              WhatsApp: +254 716 212 152</p>
            </div>
          </div>
        </body>
        </html>
      `;
      break;

    case 'ADMIN_MESSAGE':
      subject = `New Message on Your Dispute - Order #${dispute.orderId.slice(0, 8)}`;
      htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #10b981; color: white; padding: 20px; text-align: center; }
            .content { padding: 20px; background-color: #f9fafb; }
            .button { display: inline-block; padding: 12px 24px; background-color: #10b981; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
            .footer { padding: 20px; text-align: center; font-size: 12px; color: #666; }
            .message-box { background-color: white; padding: 15px; margin: 15px 0; border-left: 4px solid #10b981; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>New Message from Venda Shop Support</h1>
            </div>
            <div class="content">
              <p>Dear ${recipient.name},</p>
              <p>You have received a new message regarding your dispute for Order #${dispute.orderId.slice(0, 8)}.</p>
              
              <div class="message-box">
                <h3>Message from Support Team:</h3>
                <p>${message}</p>
              </div>

              <a href="${disputeUrl}" class="button">View and Respond</a>

              <p>Please respond at your earliest convenience to help us resolve your dispute quickly.</p>
            </div>
            <div class="footer">
              <p>Venda Sales Limited<br>
              Email: vendas@vendachain.com | Phone: +254 706 242 439<br>
              WhatsApp: +254 716 212 152</p>
            </div>
          </div>
        </body>
        </html>
      `;
      break;

    case 'DISPUTE_RESOLVED':
      subject = `Dispute Resolved - Order #${dispute.orderId.slice(0, 8)}`;
      htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #10b981; color: white; padding: 20px; text-align: center; }
            .content { padding: 20px; background-color: #f9fafb; }
            .button { display: inline-block; padding: 12px 24px; background-color: #10b981; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
            .footer { padding: 20px; text-align: center; font-size: 12px; color: #666; }
            .success-box { background-color: #d1fae5; padding: 15px; margin: 15px 0; border-left: 4px solid #10b981; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>✓ Dispute Resolved</h1>
            </div>
            <div class="content">
              <p>Dear ${recipient.name},</p>
              
              <div class="success-box">
                <p>Your dispute for Order #${dispute.orderId.slice(0, 8)} has been resolved.</p>
              </div>

              <h3>Resolution Details:</h3>
              <p><strong>Resolution Type:</strong> ${dispute.resolutionType?.replace(/_/g, ' ')}</p>
              ${dispute.resolution ? `<p><strong>Details:</strong> ${dispute.resolution}</p>` : ''}
              ${dispute.refundAmount ? `<p><strong>Refund Amount:</strong> KES ${dispute.refundAmount.toLocaleString()}</p>` : ''}

              <a href="${disputeUrl}" class="button">View Resolution Details</a>

              <p>If you have any questions about this resolution, you have the right to appeal within 7 days by contacting our support team.</p>

              <p>Thank you for your patience throughout this process.</p>
            </div>
            <div class="footer">
              <p>Venda Sales Limited<br>
              Email: vendas@vendachain.com | Phone: +254 706 242 439<br>
              WhatsApp: +254 716 212 152</p>
            </div>
          </div>
        </body>
        </html>
      `;
      break;

    case 'DISPUTE_ESCALATED':
      subject = `Dispute Escalated to Platform - Order #${dispute.orderId.slice(0, 8)}`;
      htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #f59e0b; color: white; padding: 20px; text-align: center; }
            .content { padding: 20px; background-color: #f9fafb; }
            .button { display: inline-block; padding: 12px 24px; background-color: #f59e0b; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
            .footer { padding: 20px; text-align: center; font-size: 12px; color: #666; }
            .info-box { background-color: white; padding: 15px; margin: 15px 0; border-left: 4px solid #f59e0b; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Dispute Escalated to Venda Shop</h1>
            </div>
            <div class="content">
              <p>Dear ${recipient.name},</p>
              <p>Your dispute for Order #${dispute.orderId.slice(0, 8)} has been escalated to our support team for formal investigation.</p>
              
              <div class="info-box">
                <h3>What Happens Next?</h3>
                <ol>
                  <li>Our dedicated case manager will review all evidence from both parties</li>
                  <li>We may contact you for additional information</li>
                  <li>Investigation will be completed within 7 business days</li>
                  <li>You will receive a binding decision via email</li>
                </ol>
              </div>

              <a href="${disputeUrl}" class="button">Track Your Dispute</a>

              <p>We take all disputes seriously and will conduct a thorough, impartial investigation to reach a fair resolution.</p>
            </div>
            <div class="footer">
              <p>Venda Sales Limited<br>
              Email: disputes@vendachain.com | Phone: +254 706 242 439<br>
              WhatsApp: +254 716 212 152</p>
            </div>
          </div>
        </body>
        </html>
      `;
      break;
  }

  try {
    await resend.emails.send({
      from: 'Venda Shop <disputes@vendashop.co.ke>',
      to: recipient.email,
      subject,
      html: htmlContent,
    });
  } catch (error) {
    console.error('Error sending dispute email:', error);
  }
}
