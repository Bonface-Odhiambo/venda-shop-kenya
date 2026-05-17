// Fluuz Payment Configuration
// Add your live keys to .env file

export const fluuzConfig = {
  // Business Information
  businessName: process.env.FLUUZ_BUSINESS_NAME || "Venda Sales Limited",
  businessAddress: process.env.FLUUZ_BUSINESS_ADDRESS || "Blessed House, Thika Road, Opposite Garden City Mall, Nairobi, Kenya",
  
  // Bank Details (EUR Account)
  eurIban: process.env.FLUUZ_EUR_IBAN || "",
  eurSwiftBic: process.env.FLUUZ_EUR_SWIFT_BIC || "",
  
  // Bank Details (USD Account)
  usdIban: process.env.FLUUZ_USD_IBAN || "",
  usdSwiftBic: process.env.FLUUZ_USD_SWIFT_BIC || "",
  
  // Bank Details (KES Account - if available)
  kesIban: process.env.FLUUZ_KES_IBAN || "",
  kesSwiftBic: process.env.FLUUZ_KES_SWIFT_BIC || "",
  
  // Payment Settings
  paymentDeadlineHours: parseInt(process.env.FLUUZ_PAYMENT_DEADLINE_HOURS || "48", 10), // 48 hours default
  
  // Provider Name
  providerName: "Fluuz",
};

export type FluuzCurrency = "EUR" | "USD" | "KES";

export function getFluuzBankDetails(currency: FluuzCurrency) {
  switch (currency) {
    case "EUR":
      return {
        iban: fluuzConfig.eurIban,
        swiftBic: fluuzConfig.eurSwiftBic,
        currency: "EUR",
      };
    case "USD":
      return {
        iban: fluuzConfig.usdIban,
        swiftBic: fluuzConfig.usdSwiftBic,
        currency: "USD",
      };
    case "KES":
      return {
        iban: fluuzConfig.kesIban,
        swiftBic: fluuzConfig.kesSwiftBic,
        currency: "KES",
      };
    default:
      throw new Error(`Unsupported currency: ${currency}`);
  }
}
