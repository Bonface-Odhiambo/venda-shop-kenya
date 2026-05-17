/**
 * Email templates that include product ratings
 */

export function topRatedProductsEmailHtml(data: {
  title: string;
  description: string;
  products: Array<{
    id: string;
    name: string;
    price: number;
    image?: string;
    url: string;
    avgRating: number;
    reviewCount: number;
  }>;
  ctaText?: string;
  ctaUrl?: string;
}): string {
  const productsHtml = data.products
    .map(
      (product) => `
      <div style="border: 1px solid #e0e0e0; border-radius: 8px; padding: 20px; margin-bottom: 20px; background: white;">
        ${product.image ? `<img src="${product.image}" alt="${product.name}" style="width: 100%; height: 200px; object-fit: cover; border-radius: 5px; margin-bottom: 15px;">` : ''}
        
        <h3 style="margin: 0 0 10px 0; color: #333;">${product.name}</h3>
        
        <!-- Star Rating -->
        <div style="margin-bottom: 10px;">
          ${generateStarsHtml(product.avgRating)}
          <span style="color: #666; font-size: 14px; margin-left: 8px;">
            ${product.avgRating.toFixed(1)} (${product.reviewCount} ${product.reviewCount === 1 ? 'review' : 'reviews'})
          </span>
        </div>
        
        <div style="font-size: 24px; font-weight: bold; color: #FF6B6B; margin-bottom: 15px;">
          KES ${product.price.toLocaleString()}
        </div>
        
        <a href="${product.url}" style="display: inline-block; background: #FF6B6B; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; font-weight: bold;">
          View Product
        </a>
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
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; background: #f5f5f5; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #FF6B6B 0%, #FF8E53 100%); color: white; padding: 40px; text-align: center; border-radius: 5px; margin-bottom: 30px; }
          .content { padding: 20px 0; }
          .button { display: inline-block; background: #FF6B6B; color: white; padding: 15px 40px; text-decoration: none; border-radius: 5px; margin: 20px 0; font-weight: bold; }
          .footer { text-align: center; color: #666; font-size: 12px; margin-top: 30px; border-top: 1px solid #eee; padding-top: 20px; background: white; padding: 20px; border-radius: 5px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div style="font-size: 14px; margin-bottom: 10px;">⭐ CUSTOMER FAVORITES</div>
            <h1 style="margin: 0;">${data.title}</h1>
          </div>
          
          <div style="background: white; padding: 20px; border-radius: 5px; margin-bottom: 20px;">
            <p style="font-size: 16px; text-align: center; color: #666; margin: 0;">
              ${data.description}
            </p>
          </div>
          
          <div class="content">
            ${productsHtml}
          </div>

          ${data.ctaText && data.ctaUrl ? `
            <div style="text-align: center; margin: 30px 0; background: white; padding: 30px; border-radius: 5px;">
              <a href="${data.ctaUrl}" class="button">${data.ctaText}</a>
            </div>
          ` : ''}
          
          <div class="footer">
            <p style="margin: 0 0 10px 0;">Thank you for being a valued customer!</p>
            <p style="margin: 0;">&copy; 2024 Vendachain. All rights reserved.</p>
            <p style="margin: 10px 0 0 0; font-size: 11px;">
              <a href="{{unsubscribe_url}}" style="color: #999; text-decoration: none;">Unsubscribe</a>
            </p>
          </div>
        </div>
      </body>
    </html>
  `;
}

function generateStarsHtml(rating: number): string {
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;
  const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

  let starsHtml = '';
  
  // Full stars
  for (let i = 0; i < fullStars; i++) {
    starsHtml += '<span style="color: #FFC107; font-size: 18px;">★</span>';
  }
  
  // Half star
  if (hasHalfStar) {
    starsHtml += '<span style="color: #FFC107; font-size: 18px;">⯨</span>';
  }
  
  // Empty stars
  for (let i = 0; i < emptyStars; i++) {
    starsHtml += '<span style="color: #E0E0E0; font-size: 18px;">★</span>';
  }
  
  return starsHtml;
}

export function promotionalOfferWithRatingsHtml(promoData: {
  title: string;
  description: string;
  discountPercentage?: number;
  promoCode?: string;
  expiryDate: string;
  ctaText: string;
  ctaUrl: string;
  image?: string;
  featuredProducts?: Array<{
    id: string;
    name: string;
    price: number;
    image?: string;
    url: string;
    avgRating: number;
    reviewCount: number;
  }>;
}): string {
  const featuredProductsHtml = promoData.featuredProducts
    ? `
      <div style="margin: 30px 0;">
        <h2 style="text-align: center; color: #333; margin-bottom: 20px;">⭐ Top Rated Products in This Sale</h2>
        ${promoData.featuredProducts
          .map(
            (product) => `
            <div style="border: 1px solid #e0e0e0; border-radius: 8px; padding: 15px; margin-bottom: 15px; background: white;">
              <div style="display: table; width: 100%;">
                ${product.image ? `
                  <div style="display: table-cell; width: 100px; vertical-align: middle;">
                    <img src="${product.image}" alt="${product.name}" style="width: 100px; height: 100px; object-fit: cover; border-radius: 5px;">
                  </div>
                ` : ''}
                <div style="display: table-cell; vertical-align: middle; padding-left: 15px;">
                  <h4 style="margin: 0 0 8px 0; color: #333;">${product.name}</h4>
                  <div style="margin-bottom: 8px;">
                    ${generateStarsHtml(product.avgRating)}
                    <span style="color: #666; font-size: 12px; margin-left: 5px;">
                      ${product.avgRating.toFixed(1)} (${product.reviewCount})
                    </span>
                  </div>
                  <div style="font-size: 20px; font-weight: bold; color: #FF6B6B;">
                    KES ${product.price.toLocaleString()}
                  </div>
                </div>
              </div>
            </div>
          `
          )
          .join("")}
      </div>
    `
    : '';

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; background: #f5f5f5; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #FF6B6B 0%, #FF8E53 100%); color: white; padding: 40px; text-align: center; border-radius: 5px; }
          .content { padding: 20px 0; }
          .button { display: inline-block; background: #FF6B6B; color: white; padding: 15px 40px; text-decoration: none; border-radius: 5px; margin: 20px 0; font-weight: bold; }
          .promo-code { background: #fff3cd; border: 2px dashed #FF6B6B; padding: 20px; text-align: center; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; color: #666; font-size: 12px; margin-top: 30px; border-top: 1px solid #eee; padding-top: 20px; background: white; padding: 20px; border-radius: 5px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            ${promoData.discountPercentage ? `<div style="font-size: 48px; font-weight: bold; margin-bottom: 10px;">${promoData.discountPercentage}% OFF</div>` : ''}
            <h1>${promoData.title}</h1>
          </div>
          
          <div style="background: white; padding: 20px; border-radius: 5px; margin: 20px 0;">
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

          ${featuredProductsHtml}
          
          <div class="footer">
            <p style="margin: 0 0 10px 0;">Thank you for shopping with Vendachain!</p>
            <p style="margin: 0;">&copy; 2024 Vendachain. All rights reserved.</p>
            <p style="margin: 10px 0 0 0; font-size: 11px;">
              <a href="{{unsubscribe_url}}" style="color: #999; text-decoration: none;">Unsubscribe</a>
            </p>
          </div>
        </div>
      </body>
    </html>
  `;
}
