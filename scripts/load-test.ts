#!/usr/bin/env tsx
/**
 * Load Testing Script for Venda Shop
 * 
 * Tests the application's performance under various load conditions
 * Run with: tsx scripts/load-test.ts
 */

interface TestResult {
  endpoint: string;
  totalRequests: number;
  successfulRequests: number;
  failedRequests: number;
  averageResponseTime: number;
  minResponseTime: number;
  maxResponseTime: number;
  requestsPerSecond: number;
  errors: string[];
}

interface LoadTestConfig {
  baseUrl: string;
  concurrentUsers: number;
  requestsPerUser: number;
  endpoints: string[];
}

class LoadTester {
  private config: LoadTestConfig;
  private results: Map<string, TestResult> = new Map();

  constructor(config: LoadTestConfig) {
    this.config = config;
  }

  async testEndpoint(endpoint: string): Promise<TestResult> {
    const url = `${this.config.baseUrl}${endpoint}`;
    const responseTimes: number[] = [];
    const errors: string[] = [];
    let successCount = 0;
    let failCount = 0;

    console.log(`\n🔄 Testing ${endpoint}...`);
    console.log(`   Concurrent users: ${this.config.concurrentUsers}`);
    console.log(`   Requests per user: ${this.config.requestsPerUser}`);

    const startTime = Date.now();

    // Create concurrent users
    const userPromises = Array.from({ length: this.config.concurrentUsers }, async (_, userIndex) => {
      // Each user makes multiple requests
      for (let i = 0; i < this.config.requestsPerUser; i++) {
        const requestStart = Date.now();
        
        try {
          const response = await fetch(url, {
            method: 'GET',
            headers: {
              'User-Agent': `LoadTest-User-${userIndex}`,
            },
          });

          const requestTime = Date.now() - requestStart;
          responseTimes.push(requestTime);

          if (response.ok) {
            successCount++;
          } else {
            failCount++;
            errors.push(`HTTP ${response.status}: ${response.statusText}`);
          }
        } catch (error) {
          failCount++;
          const errorMsg = error instanceof Error ? error.message : 'Unknown error';
          errors.push(errorMsg);
          responseTimes.push(Date.now() - requestStart);
        }

        // Small delay between requests from same user
        await new Promise(resolve => setTimeout(resolve, 100));
      }
    });

    await Promise.all(userPromises);

    const totalTime = (Date.now() - startTime) / 1000; // in seconds
    const totalRequests = this.config.concurrentUsers * this.config.requestsPerUser;

    const result: TestResult = {
      endpoint,
      totalRequests,
      successfulRequests: successCount,
      failedRequests: failCount,
      averageResponseTime: responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length,
      minResponseTime: Math.min(...responseTimes),
      maxResponseTime: Math.max(...responseTimes),
      requestsPerSecond: totalRequests / totalTime,
      errors: [...new Set(errors)].slice(0, 5), // Unique errors, max 5
    };

    this.results.set(endpoint, result);
    return result;
  }

  async runTests(): Promise<void> {
    console.log('🚀 Starting Load Tests...\n');
    console.log(`Base URL: ${this.config.baseUrl}`);
    console.log(`Total concurrent users: ${this.config.concurrentUsers}`);
    console.log(`Requests per user: ${this.config.requestsPerUser}`);
    console.log(`Total requests per endpoint: ${this.config.concurrentUsers * this.config.requestsPerUser}\n`);

    for (const endpoint of this.config.endpoints) {
      await this.testEndpoint(endpoint);
      // Wait between endpoint tests
      await new Promise(resolve => setTimeout(resolve, 2000));
    }

    this.printResults();
  }

  private printResults(): void {
    console.log('\n\n📊 LOAD TEST RESULTS\n');
    console.log('='.repeat(80));

    this.results.forEach((result, endpoint) => {
      const successRate = ((result.successfulRequests / result.totalRequests) * 100).toFixed(2);
      
      console.log(`\n📍 ${endpoint}`);
      console.log('-'.repeat(80));
      console.log(`Total Requests:       ${result.totalRequests}`);
      console.log(`✅ Successful:        ${result.successfulRequests} (${successRate}%)`);
      console.log(`❌ Failed:            ${result.failedRequests}`);
      console.log(`⚡ Avg Response Time: ${result.averageResponseTime.toFixed(2)}ms`);
      console.log(`🏃 Min Response Time: ${result.minResponseTime}ms`);
      console.log(`🐌 Max Response Time: ${result.maxResponseTime}ms`);
      console.log(`📈 Requests/Second:   ${result.requestsPerSecond.toFixed(2)}`);

      if (result.errors.length > 0) {
        console.log(`\n⚠️  Errors:`);
        result.errors.forEach(error => console.log(`   - ${error}`));
      }

      // Performance rating
      const rating = this.getRating(result.averageResponseTime, parseFloat(successRate));
      console.log(`\n${rating}`);
    });

    console.log('\n' + '='.repeat(80));
    this.printSummary();
  }

  private getRating(avgTime: number, successRate: number): string {
    if (successRate < 95) {
      return '🔴 POOR - Too many failures';
    }
    if (avgTime < 100) {
      return '🟢 EXCELLENT - Very fast response times';
    }
    if (avgTime < 300) {
      return '🟡 GOOD - Acceptable response times';
    }
    if (avgTime < 1000) {
      return '🟠 FAIR - Slow response times';
    }
    return '🔴 POOR - Very slow response times';
  }

  private printSummary(): void {
    const allResults = Array.from(this.results.values());
    const totalRequests = allResults.reduce((sum, r) => sum + r.totalRequests, 0);
    const totalSuccess = allResults.reduce((sum, r) => sum + r.successfulRequests, 0);
    const totalFailed = allResults.reduce((sum, r) => sum + r.failedRequests, 0);
    const avgResponseTime = allResults.reduce((sum, r) => sum + r.averageResponseTime, 0) / allResults.length;
    const overallSuccessRate = ((totalSuccess / totalRequests) * 100).toFixed(2);

    console.log('\n📋 OVERALL SUMMARY\n');
    console.log(`Total Requests:        ${totalRequests}`);
    console.log(`✅ Total Successful:   ${totalSuccess} (${overallSuccessRate}%)`);
    console.log(`❌ Total Failed:       ${totalFailed}`);
    console.log(`⚡ Avg Response Time:  ${avgResponseTime.toFixed(2)}ms`);

    console.log('\n💡 RECOMMENDATIONS\n');
    
    if (parseFloat(overallSuccessRate) < 95) {
      console.log('⚠️  High failure rate detected. Check server logs and error handling.');
    }
    
    if (avgResponseTime > 500) {
      console.log('⚠️  Slow response times. Consider:');
      console.log('   - Enabling Redis caching');
      console.log('   - Adding database indexes');
      console.log('   - Optimizing slow queries');
    } else if (avgResponseTime < 100) {
      console.log('✅ Excellent performance! Your optimizations are working well.');
    }

    console.log('\n');
  }
}

// Main execution
async function main() {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

  const config: LoadTestConfig = {
    baseUrl,
    concurrentUsers: 50, // Simulate 50 concurrent users
    requestsPerUser: 10, // Each user makes 10 requests
    endpoints: [
      '/api/categories',
      '/api/settings',
      '/api/products/1', // Test product detail (adjust ID as needed)
    ],
  };

  console.log('⚙️  Load Test Configuration:');
  console.log(`   Base URL: ${config.baseUrl}`);
  console.log(`   Concurrent Users: ${config.concurrentUsers}`);
  console.log(`   Requests per User: ${config.requestsPerUser}`);
  console.log(`   Total Requests: ${config.concurrentUsers * config.requestsPerUser * config.endpoints.length}`);
  console.log('\n⏳ Starting in 3 seconds...\n');

  await new Promise(resolve => setTimeout(resolve, 3000));

  const tester = new LoadTester(config);
  await tester.runTests();

  console.log('✅ Load testing complete!\n');
}

main().catch(console.error);
