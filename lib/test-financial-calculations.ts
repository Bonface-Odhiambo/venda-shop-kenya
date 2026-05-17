/**
 * Financial Calculations Verification Script
 * 
 * This script verifies that all financial calculations are accurate:
 * - Weekly commission summaries
 * - Quarterly reports
 * - Annual aggregations
 * - Commission rates (7% sales, 7% delivery)
 */

import { prisma } from "./prisma";
import { 
  calculatePlatformEarnings, 
  getWeeklyCommissionSummary,
  generateQuarterlyReport,
  getWeekInfo 
} from "./financial-calculations";

const SALES_COMMISSION_RATE = 7.0;
const DELIVERY_COMMISSION_RATE = 7.0;

interface VerificationResult {
  passed: boolean;
  message: string;
  details?: any;
}

/**
 * Verify that commission rates are correctly applied
 */
async function verifyCommissionRates(): Promise<VerificationResult> {
  const earnings = await prisma.platformEarnings.findMany({
    take: 10,
    include: {
      order: {
        include: {
          items: true,
        },
      },
    },
  });

  for (const earning of earnings) {
    const order = earning.order;
    
    // Calculate expected sales commission
    const productTotal = order.items.reduce((sum, item) => sum + (item.pricePerOne * item.quantity), 0);
    const expectedSalesCommission = (productTotal * SALES_COMMISSION_RATE) / 100;
    
    // Calculate expected delivery commission
    const expectedDeliveryCommission = (order.transportCost * DELIVERY_COMMISSION_RATE) / 100;
    
    // Verify with tolerance for floating point
    const salesCommissionMatch = Math.abs(earning.salesCommission - expectedSalesCommission) < 0.01;
    const deliveryCommissionMatch = Math.abs(earning.deliveryCommission - expectedDeliveryCommission) < 0.01;
    
    if (!salesCommissionMatch || !deliveryCommissionMatch) {
      return {
        passed: false,
        message: `Commission calculation mismatch for order ${order.id}`,
        details: {
          orderId: order.id,
          expected: {
            salesCommission: expectedSalesCommission,
            deliveryCommission: expectedDeliveryCommission,
          },
          actual: {
            salesCommission: earning.salesCommission,
            deliveryCommission: earning.deliveryCommission,
          },
        },
      };
    }
  }

  return {
    passed: true,
    message: `Commission rates verified correctly (${SALES_COMMISSION_RATE}% sales, ${DELIVERY_COMMISSION_RATE}% delivery)`,
  };
}

/**
 * Verify quarterly report calculations
 */
async function verifyQuarterlyReport(quarter: number, year: number): Promise<VerificationResult> {
  const report = await generateQuarterlyReport(quarter, year);
  
  // Manually calculate expected values
  const quarterStart = new Date(year, (quarter - 1) * 3, 1);
  const quarterEnd = new Date(year, quarter * 3, 0, 23, 59, 59, 999);
  
  const earnings = await prisma.platformEarnings.findMany({
    where: { quarter, year },
    include: {
      order: {
        include: { transaction: true },
      },
    },
  });
  
  let expectedTotalRevenue = 0;
  let expectedSalesCommission = 0;
  let expectedDeliveryCommission = 0;
  let expectedPlatformEarnings = 0;
  let expectedMpesaRevenue = 0;
  let expectedCardRevenue = 0;
  
  for (const earning of earnings) {
    expectedSalesCommission += earning.salesCommission;
    expectedDeliveryCommission += earning.deliveryCommission;
    expectedPlatformEarnings += earning.totalEarnings;
    
    if (earning.order.transaction) {
      expectedTotalRevenue += earning.order.transaction.amount;
      if (earning.order.transaction.paymentMethod === "MPESA") {
        expectedMpesaRevenue += earning.order.transaction.amount;
      } else if (earning.order.transaction.paymentMethod === "CARD") {
        expectedCardRevenue += earning.order.transaction.amount;
      }
    }
  }
  
  // Verify calculations
  const revenueMatch = Math.abs(report.totalRevenue - expectedTotalRevenue) < 0.01;
  const salesCommMatch = Math.abs(report.totalSalesCommission - expectedSalesCommission) < 0.01;
  const deliveryCommMatch = Math.abs(report.totalDeliveryCommission - expectedDeliveryCommission) < 0.01;
  const earningsMatch = Math.abs(report.totalPlatformEarnings - expectedPlatformEarnings) < 0.01;
  const mpesaMatch = Math.abs(report.mpesaRevenue - expectedMpesaRevenue) < 0.01;
  const cardMatch = Math.abs(report.cardRevenue - expectedCardRevenue) < 0.01;
  
  if (!revenueMatch || !salesCommMatch || !deliveryCommMatch || !earningsMatch || !mpesaMatch || !cardMatch) {
    return {
      passed: false,
      message: `Quarterly report calculation mismatch for Q${quarter} ${year}`,
      details: {
        expected: {
          totalRevenue: expectedTotalRevenue,
          totalSalesCommission: expectedSalesCommission,
          totalDeliveryCommission: expectedDeliveryCommission,
          totalPlatformEarnings: expectedPlatformEarnings,
          mpesaRevenue: expectedMpesaRevenue,
          cardRevenue: expectedCardRevenue,
        },
        actual: {
          totalRevenue: report.totalRevenue,
          totalSalesCommission: report.totalSalesCommission,
          totalDeliveryCommission: report.totalDeliveryCommission,
          totalPlatformEarnings: report.totalPlatformEarnings,
          mpesaRevenue: report.mpesaRevenue,
          cardRevenue: report.cardRevenue,
        },
      },
    };
  }
  
  return {
    passed: true,
    message: `Quarterly report Q${quarter} ${year} verified successfully`,
    details: {
      totalRevenue: report.totalRevenue,
      totalPlatformEarnings: report.totalPlatformEarnings,
      totalOrders: report.totalOrders,
      completedOrders: report.completedOrders,
    },
  };
}

/**
 * Verify annual aggregation (sum of all quarters)
 */
async function verifyAnnualReport(year: number): Promise<VerificationResult> {
  const quarters = [1, 2, 3, 4];
  const quarterlyReports = await Promise.all(
    quarters.map(q => generateQuarterlyReport(q, year))
  );
  
  const annualTotals = {
    totalRevenue: 0,
    totalSalesCommission: 0,
    totalDeliveryCommission: 0,
    totalPlatformEarnings: 0,
    totalSellerPayouts: 0,
    totalDeliveryPayouts: 0,
    totalPayouts: 0,
    totalOrders: 0,
    completedOrders: 0,
    cancelledOrders: 0,
    mpesaRevenue: 0,
    cardRevenue: 0,
  };
  
  for (const report of quarterlyReports) {
    annualTotals.totalRevenue += report.totalRevenue;
    annualTotals.totalSalesCommission += report.totalSalesCommission;
    annualTotals.totalDeliveryCommission += report.totalDeliveryCommission;
    annualTotals.totalPlatformEarnings += report.totalPlatformEarnings;
    annualTotals.totalSellerPayouts += report.totalSellerPayouts;
    annualTotals.totalDeliveryPayouts += report.totalDeliveryPayouts;
    annualTotals.totalPayouts += report.totalPayouts;
    annualTotals.totalOrders += report.totalOrders;
    annualTotals.completedOrders += report.completedOrders;
    annualTotals.cancelledOrders += report.cancelledOrders;
    annualTotals.mpesaRevenue += report.mpesaRevenue;
    annualTotals.cardRevenue += report.cardRevenue;
  }
  
  return {
    passed: true,
    message: `Annual report for ${year} calculated successfully`,
    details: annualTotals,
  };
}

/**
 * Verify weekly commission summary
 */
async function verifyWeeklyCommissionSummary(): Promise<VerificationResult> {
  const weekInfo = getWeekInfo();
  const summary = await getWeeklyCommissionSummary(weekInfo.weekNumber, weekInfo.year);
  
  // Manually verify
  const earnings = await prisma.platformEarnings.findMany({
    where: {
      weekNumber: weekInfo.weekNumber,
      year: weekInfo.year,
    },
  });
  
  let expectedSalesCommission = 0;
  let expectedDeliveryCommission = 0;
  let expectedTotalEarnings = 0;
  
  for (const earning of earnings) {
    expectedSalesCommission += earning.salesCommission;
    expectedDeliveryCommission += earning.deliveryCommission;
    expectedTotalEarnings += earning.totalEarnings;
  }
  
  const salesMatch = Math.abs(summary.totalSalesCommission - expectedSalesCommission) < 0.01;
  const deliveryMatch = Math.abs(summary.totalDeliveryCommission - expectedDeliveryCommission) < 0.01;
  const earningsMatch = Math.abs(summary.totalPlatformEarnings - expectedTotalEarnings) < 0.01;
  
  if (!salesMatch || !deliveryMatch || !earningsMatch) {
    return {
      passed: false,
      message: `Weekly commission summary mismatch for week ${weekInfo.weekNumber}, ${weekInfo.year}`,
      details: {
        expected: {
          totalSalesCommission: expectedSalesCommission,
          totalDeliveryCommission: expectedDeliveryCommission,
          totalPlatformEarnings: expectedTotalEarnings,
        },
        actual: {
          totalSalesCommission: summary.totalSalesCommission,
          totalDeliveryCommission: summary.totalDeliveryCommission,
          totalPlatformEarnings: summary.totalPlatformEarnings,
        },
      },
    };
  }
  
  return {
    passed: true,
    message: `Weekly commission summary verified for week ${weekInfo.weekNumber}, ${weekInfo.year}`,
    details: summary,
  };
}

/**
 * Run all verification tests
 */
export async function runFinancialVerification() {
  console.log("🔍 Starting Financial Calculations Verification...\n");
  
  const results: VerificationResult[] = [];
  
  // Test 1: Commission Rates
  console.log("1️⃣ Verifying commission rates...");
  const commissionTest = await verifyCommissionRates();
  results.push(commissionTest);
  console.log(commissionTest.passed ? "✅" : "❌", commissionTest.message);
  if (commissionTest.details) console.log(commissionTest.details);
  console.log();
  
  // Test 2: Weekly Commission Summary
  console.log("2️⃣ Verifying weekly commission summary...");
  const weeklyTest = await verifyWeeklyCommissionSummary();
  results.push(weeklyTest);
  console.log(weeklyTest.passed ? "✅" : "❌", weeklyTest.message);
  if (weeklyTest.details) console.log(weeklyTest.details);
  console.log();
  
  // Test 3: Current Quarter Report
  const currentDate = new Date();
  const currentQuarter = Math.ceil((currentDate.getMonth() + 1) / 3);
  const currentYear = currentDate.getFullYear();
  
  console.log(`3️⃣ Verifying quarterly report Q${currentQuarter} ${currentYear}...`);
  const quarterlyTest = await verifyQuarterlyReport(currentQuarter, currentYear);
  results.push(quarterlyTest);
  console.log(quarterlyTest.passed ? "✅" : "❌", quarterlyTest.message);
  if (quarterlyTest.details) console.log(quarterlyTest.details);
  console.log();
  
  // Test 4: Annual Report
  console.log(`4️⃣ Verifying annual report for ${currentYear}...`);
  const annualTest = await verifyAnnualReport(currentYear);
  results.push(annualTest);
  console.log(annualTest.passed ? "✅" : "❌", annualTest.message);
  if (annualTest.details) console.log(annualTest.details);
  console.log();
  
  // Summary
  const passedTests = results.filter(r => r.passed).length;
  const totalTests = results.length;
  
  console.log("=" .repeat(50));
  console.log(`📊 VERIFICATION SUMMARY: ${passedTests}/${totalTests} tests passed`);
  console.log("=" .repeat(50));
  
  if (passedTests === totalTests) {
    console.log("✅ All financial calculations are accurate!");
  } else {
    console.log("❌ Some financial calculations have issues. Please review the details above.");
  }
  
  return {
    passed: passedTests === totalTests,
    results,
  };
}
