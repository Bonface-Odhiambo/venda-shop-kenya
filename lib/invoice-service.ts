import { prisma } from "./prisma";
import { fluuzConfig, getFluuzBankDetails, type FluuzCurrency } from "./fluuz-config";

export interface InvoiceData {
  orderId: string;
  invoiceNumber: string;
  invoiceDate: Date;
  paymentDeadline: Date;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  deliveryAddress?: string;
  items: Array<{
    name: string;
    quantity: number;
    unitPrice: number;
    total: number;
  }>;
  subtotal: number;
  transportCost: number;
  total: number;
  currency: FluuzCurrency;
}

export function generateInvoiceNumber(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const timestamp = now.getTime();
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, "0");
  
  return `INV-${year}${month}-${timestamp}-${random}`;
}

export function generateInvoiceHTML(data: InvoiceData): string {
  const bankDetails = getFluuzBankDetails(data.currency);
  
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Invoice ${data.invoiceNumber}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { 
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      line-height: 1.6;
      color: #333;
      background: #f5f5f5;
      padding: 20px;
    }
    .invoice-container {
      max-width: 800px;
      margin: 0 auto;
      background: white;
      padding: 40px;
      box-shadow: 0 0 10px rgba(0,0,0,0.1);
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: start;
      margin-bottom: 40px;
      padding-bottom: 20px;
      border-bottom: 3px solid #00D084;
    }
    .company-info h1 {
      color: #00D084;
      font-size: 28px;
      margin-bottom: 5px;
    }
    .company-info p {
      color: #666;
      font-size: 14px;
    }
    .invoice-info {
      text-align: right;
    }
    .invoice-info h2 {
      font-size: 32px;
      color: #333;
      margin-bottom: 10px;
    }
    .invoice-info p {
      color: #666;
      font-size: 14px;
    }
    .section {
      margin-bottom: 30px;
    }
    .section-title {
      font-size: 16px;
      font-weight: 600;
      color: #00D084;
      margin-bottom: 10px;
      text-transform: uppercase;
    }
    .customer-info, .payment-info {
      background: #f9f9f9;
      padding: 20px;
      border-radius: 5px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 20px 0;
    }
    th {
      background: #00D084;
      color: white;
      padding: 12px;
      text-align: left;
      font-weight: 600;
    }
    td {
      padding: 12px;
      border-bottom: 1px solid #eee;
    }
    tr:hover {
      background: #f9f9f9;
    }
    .text-right {
      text-align: right;
    }
    .totals {
      margin-top: 20px;
      text-align: right;
    }
    .totals table {
      margin-left: auto;
      width: 300px;
    }
    .totals td {
      padding: 8px;
    }
    .totals .total-row {
      font-weight: bold;
      font-size: 18px;
      background: #00D084;
      color: white;
    }
    .payment-instructions {
      background: #fff9e6;
      border-left: 4px solid #ffc107;
      padding: 20px;
      margin: 30px 0;
    }
    .payment-instructions h3 {
      color: #f57c00;
      margin-bottom: 15px;
    }
    .bank-details {
      background: white;
      padding: 15px;
      border-radius: 5px;
      margin-top: 15px;
    }
    .bank-details p {
      margin: 8px 0;
      display: flex;
      justify-content: space-between;
    }
    .bank-details strong {
      color: #333;
      min-width: 150px;
    }
    .reference-highlight {
      background: #ffeb3b;
      padding: 2px 6px;
      border-radius: 3px;
      font-weight: bold;
    }
    .footer {
      margin-top: 40px;
      padding-top: 20px;
      border-top: 2px solid #eee;
      text-align: center;
      color: #666;
      font-size: 12px;
    }
    @media print {
      body { background: white; padding: 0; }
      .invoice-container { box-shadow: none; }
    }
  </style>
</head>
<body>
  <div class="invoice-container">
    <!-- Header -->
    <div class="header">
      <div class="company-info">
        <h1>${fluuzConfig.businessName}</h1>
        <p>${fluuzConfig.businessAddress}</p>
      </div>
      <div class="invoice-info">
        <h2>INVOICE</h2>
        <p><strong>Invoice #:</strong> ${data.invoiceNumber}</p>
        <p><strong>Date:</strong> ${data.invoiceDate.toLocaleDateString()}</p>
        <p><strong>Due Date:</strong> ${data.paymentDeadline.toLocaleDateString()}</p>
      </div>
    </div>

    <!-- Customer Information -->
    <div class="section">
      <div class="section-title">Bill To</div>
      <div class="customer-info">
        <p><strong>Name:</strong> ${data.customerName}</p>
        <p><strong>Email:</strong> ${data.customerEmail}</p>
        ${data.customerPhone ? `<p><strong>Phone:</strong> ${data.customerPhone}</p>` : ""}
        ${data.deliveryAddress ? `<p><strong>Delivery Address:</strong> ${data.deliveryAddress}</p>` : ""}
      </div>
    </div>

    <!-- Order Items -->
    <div class="section">
      <div class="section-title">Order Details</div>
      <table>
        <thead>
          <tr>
            <th>Item</th>
            <th class="text-right">Quantity</th>
            <th class="text-right">Unit Price</th>
            <th class="text-right">Total</th>
          </tr>
        </thead>
        <tbody>
          ${data.items.map(item => `
            <tr>
              <td>${item.name}</td>
              <td class="text-right">${item.quantity}</td>
              <td class="text-right">${data.currency} ${item.unitPrice.toFixed(2)}</td>
              <td class="text-right">${data.currency} ${item.total.toFixed(2)}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>

      <!-- Totals -->
      <div class="totals">
        <table>
          <tr>
            <td>Subtotal:</td>
            <td class="text-right">${data.currency} ${data.subtotal.toFixed(2)}</td>
          </tr>
          <tr>
            <td>Transport Cost:</td>
            <td class="text-right">${data.currency} ${data.transportCost.toFixed(2)}</td>
          </tr>
          <tr class="total-row">
            <td>TOTAL DUE:</td>
            <td class="text-right">${data.currency} ${data.total.toFixed(2)}</td>
          </tr>
        </table>
      </div>
    </div>

    <!-- Payment Instructions -->
    <div class="payment-instructions">
      <h3>⚠️ Payment Instructions</h3>
      <p>Please complete your payment via bank transfer using the details below:</p>
      
      <div class="bank-details">
        <p><strong>Payment Method:</strong> <span>Bank Transfer (Fluuz)</span></p>
        <p><strong>Beneficiary Name:</strong> <span>${fluuzConfig.businessName}</span></p>
        <p><strong>Bank / Provider:</strong> <span>${fluuzConfig.providerName}</span></p>
        <p><strong>IBAN:</strong> <span>${bankDetails.iban || "Contact us for details"}</span></p>
        <p><strong>SWIFT/BIC:</strong> <span>${bankDetails.swiftBic || "Contact us for details"}</span></p>
        <p><strong>Amount:</strong> <span>${data.currency} ${data.total.toFixed(2)}</span></p>
        <p><strong>Reference:</strong> <span class="reference-highlight">${data.invoiceNumber}</span></p>
      </div>

      <p style="margin-top: 15px; font-weight: 600; color: #d32f2f;">
        ⚠️ IMPORTANT: Please include the reference number <span class="reference-highlight">${data.invoiceNumber}</span> 
        in your bank transfer to ensure your payment is processed correctly.
      </p>
      
      <p style="margin-top: 10px;">
        Your order will be processed and shipped once payment is confirmed. 
        Payment must be received by <strong>${data.paymentDeadline.toLocaleDateString()}</strong>.
      </p>
    </div>

    <!-- Footer -->
    <div class="footer">
      <p>Thank you for your business!</p>
      <p>For any questions regarding this invoice, please contact us at ${data.customerEmail}</p>
      <p style="margin-top: 10px;">© ${new Date().getFullYear()} ${fluuzConfig.businessName}. All rights reserved.</p>
    </div>
  </div>
</body>
</html>
  `.trim();
}

export async function createInvoiceForOrder(orderId: string, currency: FluuzCurrency = "KES"): Promise<InvoiceData> {
  // Fetch order with all details
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      user: {
        select: {
          name: true,
          email: true,
          phoneNumber: true,
        },
      },
      items: {
        include: {
          product: {
            select: {
              name: true,
            },
          },
        },
      },
    },
  });

  if (!order) {
    throw new Error(`Order ${orderId} not found`);
  }

  // Generate invoice number
  const invoiceNumber = generateInvoiceNumber();
  const invoiceDate = new Date();
  const paymentDeadline = new Date(invoiceDate.getTime() + fluuzConfig.paymentDeadlineHours * 60 * 60 * 1000);

  // Calculate totals
  const items = order.items.map(item => ({
    name: item.product.name,
    quantity: item.quantity,
    unitPrice: item.pricePerOne,
    total: item.pricePerOne * item.quantity,
  }));

  const subtotal = items.reduce((sum, item) => sum + item.total, 0);
  const total = subtotal + order.transportCost;

  const invoiceData: InvoiceData = {
    orderId: order.id,
    invoiceNumber,
    invoiceDate,
    paymentDeadline,
    customerName: order.user.name || "Customer",
    customerEmail: order.user.email || "",
    customerPhone: order.user.phoneNumber || undefined,
    deliveryAddress: order.deliveryAddress || undefined,
    items,
    subtotal,
    transportCost: order.transportCost,
    total,
    currency,
  };

  // Update order with invoice details
  await prisma.order.update({
    where: { id: orderId },
    data: {
      invoiceNumber,
      paymentDeadline,
      status: "PENDING_PAYMENT",
    },
  });

  return invoiceData;
}
