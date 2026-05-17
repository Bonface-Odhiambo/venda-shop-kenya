import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

interface ReturnEmailInput {
  type:
    | 'RETURN_REQUEST_CREATED'
    | 'RETURN_APPROVED'
    | 'RETURN_REJECTED'
    | 'RETURN_STATUS_UPDATED'
    | 'PICKUP_SCHEDULED'
    | 'REFUND_PROCESSED';
  returnRequest: any;
  recipient: any;
}

export async function sendReturnEmail(input: ReturnEmailInput) {
  const { type, returnRequest, recipient } = input;

  let subject = '';
  let htmlContent = '';

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://vendashop.co.ke';
  const returnUrl = `${baseUrl}/orders/${returnRequest.orderId}?tab=returns`;

  switch (type) {
    case 'RETURN_REQUEST_CREATED':
      subject = `Return Request Received - RA #${returnRequest.raNumber}`;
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
            .ra-number { background-color: #fef3c7; padding: 10px; font-size: 18px; font-weight: bold; text-align: center; margin: 15px 0; border-radius: 5px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>✓ Return Request Received</h1>
            </div>
            <div class="content">
              <p>Dear ${recipient.name},</p>
              <p>We have received your return request for Order #${returnRequest.orderId.slice(0, 8)}.</p>
              
              <div class="ra-number">
                Return Authorization Number: ${returnRequest.raNumber}
              </div>

              <div class="info-box">
                <h3>Return Details</h3>
                <p><strong>Reason:</strong> ${returnRequest.returnReason.replace(/_/g, ' ')}</p>
                <p><strong>Request Type:</strong> ${returnRequest.requestType}</p>
                <p><strong>Status:</strong> Pending Approval</p>
              </div>

              <h3>What Happens Next?</h3>
              <ol>
                <li>Our team will review your request within 24-48 hours</li>
                <li>You will receive approval or additional information requests</li>
                <li>Once approved, we'll arrange pickup or provide return shipping instructions</li>
                <li>After inspection, your refund will be processed within 3-5 business days</li>
              </ol>

              <a href="${returnUrl}" class="button">Track Return Status</a>

              <p><strong>Important:</strong> Please keep all original packaging and accessories. Do not ship the product until you receive approval and shipping instructions.</p>
            </div>
            <div class="footer">
              <p>Venda Sales Limited<br>
              Blessed House, Thika Road, Opposite Garden City Mall, Nairobi<br>
              Email: returns@vendachain.com | Phone: +254 706 242 439<br>
              WhatsApp: +254 716 212 152</p>
            </div>
          </div>
        </body>
        </html>
      `;
      break;

    case 'RETURN_APPROVED':
      subject = `Return Approved - RA #${returnRequest.raNumber}`;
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
            .info-box { background-color: white; padding: 15px; margin: 15px 0; border-left: 4px solid #3b82f6; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>✓ Return Request Approved</h1>
            </div>
            <div class="content">
              <p>Dear ${recipient.name},</p>
              
              <div class="success-box">
                <p><strong>Great news!</strong> Your return request (RA #${returnRequest.raNumber}) has been approved.</p>
              </div>

              <div class="info-box">
                <h3>Return Instructions</h3>
                <p><strong>RA Number:</strong> ${returnRequest.raNumber}</p>
                ${returnRequest.pickupScheduled ? `<p><strong>Pickup Date:</strong> ${new Date(returnRequest.pickupDate).toLocaleDateString()}</p>` : ''}
                <p><strong>Return Shipping:</strong> ${returnRequest.returnShippingCost === 0 ? 'FREE (We will arrange pickup)' : 'Customer responsibility'}</p>
              </div>

              <h3>How to Package Your Return</h3>
              <ol>
                <li>Use the original packaging if possible</li>
                <li>Include all accessories, manuals, and components</li>
                <li>Ensure the product is securely packed</li>
                <li>Write the RA number <strong>${returnRequest.raNumber}</strong> on the outside of the package</li>
                <li>Include a copy of your invoice or order confirmation</li>
              </ol>

              ${returnRequest.returnShippingCost === 0 ? `
                <div class="info-box">
                  <h3>Free Pickup Arranged</h3>
                  <p>We will arrange a courier to collect the item from your address. Please ensure someone is available to hand over the package.</p>
                  ${returnRequest.pickupScheduled ? `<p><strong>Scheduled Pickup:</strong> ${new Date(returnRequest.pickupDate).toLocaleDateString()}</p>` : '<p>You will receive pickup details within 24 hours.</p>'}
                </div>
              ` : `
                <div class="info-box">
                  <h3>Shipping Address</h3>
                  <p>Venda Sales Limited<br>
                  Returns Department<br>
                  Blessed House, Thika Road<br>
                  Opposite Garden City Mall<br>
                  Nairobi, Kenya</p>
                  <p><strong>Important:</strong> Use a trackable shipping method and keep your receipt.</p>
                </div>
              `}

              <a href="${returnUrl}" class="button">View Return Details</a>

              <p>Once we receive and inspect your return, we will process your refund within 3-5 business days.</p>
            </div>
            <div class="footer">
              <p>Venda Sales Limited<br>
              Email: returns@vendachain.com | Phone: +254 706 242 439<br>
              WhatsApp: +254 716 212 152</p>
            </div>
          </div>
        </body>
        </html>
      `;
      break;

    case 'RETURN_REJECTED':
      subject = `Return Request Update - RA #${returnRequest.raNumber}`;
      htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #ef4444; color: white; padding: 20px; text-align: center; }
            .content { padding: 20px; background-color: #f9fafb; }
            .button { display: inline-block; padding: 12px 24px; background-color: #3b82f6; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
            .footer { padding: 20px; text-align: center; font-size: 12px; color: #666; }
            .warning-box { background-color: #fef2f2; padding: 15px; margin: 15px 0; border-left: 4px solid #ef4444; }
            .info-box { background-color: white; padding: 15px; margin: 15px 0; border-left: 4px solid #3b82f6; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Return Request Update</h1>
            </div>
            <div class="content">
              <p>Dear ${recipient.name},</p>
              
              <div class="warning-box">
                <p>We regret to inform you that your return request (RA #${returnRequest.raNumber}) cannot be approved at this time.</p>
              </div>

              <div class="info-box">
                <h3>Reason for Rejection</h3>
                <p>${returnRequest.rejectionReason}</p>
              </div>

              <h3>What You Can Do</h3>
              <ul>
                <li>Review our return policy to understand eligibility criteria</li>
                <li>Contact our customer service team if you have questions</li>
                <li>If you believe this decision is incorrect, you can appeal by contacting us</li>
              </ul>

              <a href="${returnUrl}" class="button">Contact Support</a>

              <p>We're here to help resolve any issues. Please don't hesitate to reach out to our customer service team.</p>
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

    case 'RETURN_STATUS_UPDATED':
      subject = `Return Status Update - RA #${returnRequest.raNumber}`;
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
              <h1>Return Status Updated</h1>
            </div>
            <div class="content">
              <p>Dear ${recipient.name},</p>
              <p>The status of your return request (RA #${returnRequest.raNumber}) has been updated.</p>
              
              <div class="info-box">
                <h3>Current Status</h3>
                <p><strong>Status:</strong> ${returnRequest.status.replace(/_/g, ' ')}</p>
                ${returnRequest.inspectionNotes ? `<p><strong>Notes:</strong> ${returnRequest.inspectionNotes}</p>` : ''}
              </div>

              <a href="${returnUrl}" class="button">View Full Details</a>

              <p>You can track your return status at any time by logging into your account.</p>
            </div>
            <div class="footer">
              <p>Venda Sales Limited<br>
              Email: returns@vendachain.com | Phone: +254 706 242 439</p>
            </div>
          </div>
        </body>
        </html>
      `;
      break;

    case 'REFUND_PROCESSED':
      subject = `Refund Processed - RA #${returnRequest.raNumber}`;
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
            .refund-box { background-color: white; padding: 20px; margin: 15px 0; border: 2px solid #10b981; border-radius: 8px; text-align: center; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>✓ Refund Processed</h1>
            </div>
            <div class="content">
              <p>Dear ${recipient.name},</p>
              
              <div class="success-box">
                <p><strong>Great news!</strong> Your refund has been processed successfully.</p>
              </div>

              <div class="refund-box">
                <h2 style="color: #10b981; margin: 0;">KES ${returnRequest.refundAmount?.toLocaleString() || '0'}</h2>
                <p style="margin: 5px 0; color: #666;">Refund Amount</p>
              </div>

              <div class="info-box">
                <h3>Refund Details</h3>
                <p><strong>RA Number:</strong> ${returnRequest.raNumber}</p>
                <p><strong>Refund Method:</strong> ${returnRequest.refundMethod?.replace(/_/g, ' ')}</p>
                <p><strong>Processing Date:</strong> ${new Date().toLocaleDateString()}</p>
                ${returnRequest.restockingFee > 0 ? `<p><strong>Restocking Fee:</strong> KES ${returnRequest.restockingFee.toLocaleString()}</p>` : ''}
                ${returnRequest.shippingCostRefund > 0 ? `<p><strong>Shipping Refund:</strong> KES ${returnRequest.shippingCostRefund.toLocaleString()}</p>` : ''}
              </div>

              <h3>When Will I Receive My Refund?</h3>
              <ul>
                <li><strong>M-Pesa:</strong> 1-3 business days</li>
                <li><strong>Bank Card:</strong> 5-10 business days</li>
                <li><strong>Bank Transfer:</strong> 3-5 business days</li>
                <li><strong>Store Credit:</strong> Immediate</li>
              </ul>

              <a href="${returnUrl}" class="button">View Return Details</a>

              <p>Thank you for your patience throughout this process. We value your business and hope to serve you again soon.</p>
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
  }

  try {
    await resend.emails.send({
      from: 'Venda Shop <returns@vendashop.co.ke>',
      to: recipient.email,
      subject,
      html: htmlContent,
    });
  } catch (error) {
    console.error('Error sending return email:', error);
  }
}
