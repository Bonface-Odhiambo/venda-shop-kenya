# Kenyan Tax Compliance - Invoice System

## Overview

This document outlines the tax compliance implementation for Venda Shop Kenya's e-commerce platform in accordance with Kenya Revenue Authority (KRA) regulations.

---

## Tax Structure

### 1. Digital Service Tax (DST) - 1.5%

**Applicability:**
- Non-resident entities without a permanent establishment in Kenya
- Digital marketplace sales
- Streaming services
- Downloadable content
- Acts as a final tax

**Calculation:**
```
DST = Gross Transaction Value (excluding VAT) × 1.5%
```

**Payment Deadline:**
- Due on or before the 20th day of the following month

**Notes:**
- For residents, DST is considered an advance tax that can be offset against corporate income tax
- Non-residents must appoint a local tax representative

---

### 2. Value Added Tax (VAT) - 16%

**Applicability:**
- Taxable electronic supplies
- Internet services
- Digital marketplace supplies
- Mandatory for digital marketplace transactions

**Calculation:**
```
VAT = Taxable Supply Value × 16%
```

---

### 3. Turnover Tax (TOT) - 1.5%

**Applicability:**
- Small businesses (resident)
- Turnover between KSh 1M - 25M
- Effective July 2023

**Calculation:**
```
TOT = Gross Sales × 1.5%
```

---

## Digital Marketplace Definition

Platforms enabling direct interaction between buyers and sellers, including:
- Websites
- Mobile applications
- Social media platforms
- Examples: Jumia, Amazon, Facebook Marketplace

---

## Physical Goods

For physical goods sold through the platform:
- Normal customs duties apply at port of entry
- Import VAT (16%) applies at port of entry
- Digital marketplace transaction fees may apply

---

## Implementation in Invoice System

### Invoice Components

**1. Company Header:**
- Venda Sales Limited logo
- Company name and KRA PIN
- "E-commerce Marketplace Platform" designation

**2. Invoice Title:**
- "TAX INVOICE" (required for KRA compliance)

**3. Tax Breakdown Section:**
```
Tax Breakdown (For Documentation - Included in Total):
  Digital Service Tax (DST) @ 1.5%: KSh XXX
  Value Added Tax (VAT) @ 16%: KSh XXX
  Turnover Tax (TOT) @ 1.5%: KSh XXX
```

**4. Tax Compliance Notes:**
- KRA regulation compliance statement
- DST applicability details
- VAT applicability details
- TOT applicability details
- Commission calculation clarification
- Physical goods customs notice
- Payment deadline reminder

---

## Important Clarifications

### ⚠️ CRITICAL: Commission Calculations

**Tax amounts shown on invoices are for DOCUMENTATION PURPOSES ONLY.**

They DO NOT affect:
- Platform commission calculations
- Seller payouts
- Platform earnings
- Revenue sharing

**Commission Calculation Formula (Unchanged):**
```javascript
platformCommission = orderSubtotal × commissionPercentage
sellerPayout = orderSubtotal - platformCommission
```

The tax breakdown is purely for buyer's tax compliance records and KRA documentation.

---

## Invoice Generation

### Location
`app/api/orders/[orderId]/invoice/route.ts`

### Tax Calculation Code
```typescript
const totalBeforeTax = subtotal + (order.transportCost || 0);
const dst = totalBeforeTax * 0.015; // 1.5% Digital Service Tax
const vat = totalBeforeTax * 0.16;  // 16% VAT
const tot = totalBeforeTax * 0.015; // 1.5% Turnover Tax
```

### Logo Integration
```typescript
const logoPath = path.join(process.cwd(), 'public', 'venda-sales-logo.svg');
pdf.addImage(`data:image/svg+xml;base64,${logoData}`, 'SVG', 20, yPosition, 40, 40);
```

---

## Compliance Checklist

- [x] Invoice includes company logo (Venda Sales Limited)
- [x] Invoice titled "TAX INVOICE"
- [x] KRA PIN displayed on invoice
- [x] DST (1.5%) calculated and shown
- [x] VAT (16%) calculated and shown
- [x] TOT (1.5%) calculated and shown
- [x] Tax compliance notes included
- [x] Payment deadline information included
- [x] Clear statement that taxes don't affect commission
- [x] Physical goods customs notice included

---

## KRA Reporting Requirements

### Monthly Obligations

**For Platform (Venda Sales Limited):**
1. Calculate total DST collected
2. Submit DST payment by 20th of following month
3. File VAT returns (if registered)
4. Maintain transaction records

**For Sellers:**
1. Individual tax obligations based on turnover
2. TOT applicable if turnover KSh 1M - 25M
3. Income tax obligations as per KRA guidelines

---

## Customer Invoice Access

Customers can download their tax invoice from:
1. Order tracking page: `/orders/[orderId]`
2. Click "Download Invoice" button
3. PDF generated with full tax breakdown

---

## Technical Details

### Dependencies
- `jspdf` - PDF generation
- `fs` - File system (logo loading)
- `path` - Path resolution

### Invoice Format
- PDF format
- A4 size
- Professional layout
- Orange branding (#D97706)
- Clear tax breakdown section
- Comprehensive compliance notes

---

## Future Enhancements

### Potential Additions
1. QR code for KRA verification
2. Digital signature
3. ETR (Electronic Tax Register) integration
4. Automated KRA reporting
5. Multi-currency support with tax conversion
6. Seller-specific tax certificates

---

## Support & Compliance

**For Tax Compliance Questions:**
- Contact: support@vendachain.com
- KRA iTax Portal: https://itax.kra.go.ke
- KRA Helpline: 0711 099 999

**For Invoice Issues:**
- Email: support@vendachain.com
- Include Order ID in subject line

---

## Legal Disclaimer

This tax breakdown is provided for documentation and compliance purposes. Venda Sales Limited is not a tax advisor. Buyers and sellers should consult with qualified tax professionals for specific tax advice and obligations.

Tax rates and regulations are subject to change by the Kenya Revenue Authority. Always verify current rates with KRA.

---

## Version History

- **v1.0** (Feb 2026) - Initial tax compliance implementation
  - Added DST, VAT, TOT calculations
  - Integrated Venda Sales Limited logo
  - Added comprehensive tax compliance notes
  - Clarified commission calculation independence

---

**Last Updated:** February 3, 2026  
**Maintained By:** Venda Shop Kenya Development Team
