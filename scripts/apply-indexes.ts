// scripts/apply-indexes.ts
// Apply performance indexes to the database

import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

const prisma = new PrismaClient();

async function applyIndexes() {
  console.log('📊 Applying performance indexes to database...\n');

  const sqlFile = path.join(__dirname, '..', 'prisma', 'migrations', 'add_performance_indexes.sql');
  const sql = fs.readFileSync(sqlFile, 'utf-8');

  // Split by semicolon and filter out empty statements
  const statements = sql
    .split(';')
    .map(s => s.trim())
    .filter(s => s.length > 0 && !s.startsWith('--'));

  let successCount = 0;
  let skipCount = 0;
  let errorCount = 0;

  for (const statement of statements) {
    try {
      // Extract index name from the statement
      const indexNameMatch = statement.match(/idx_\w+/);
      const indexName = indexNameMatch ? indexNameMatch[0] : 'unknown';

      await prisma.$executeRawUnsafe(statement);
      console.log(`✅ Created index: ${indexName}`);
      successCount++;
    } catch (error: any) {
      if (error.message?.includes('already exists')) {
        const indexNameMatch = statement.match(/idx_\w+/);
        const indexName = indexNameMatch ? indexNameMatch[0] : 'unknown';
        console.log(`⏭️  Skipped (already exists): ${indexName}`);
        skipCount++;
      } else {
        console.error(`❌ Error:`, error.message);
        errorCount++;
      }
    }
  }

  console.log('\n📊 Summary:');
  console.log(`   ✅ Created: ${successCount}`);
  console.log(`   ⏭️  Skipped: ${skipCount}`);
  console.log(`   ❌ Errors: ${errorCount}`);
  console.log(`   📝 Total: ${statements.length}`);

  await prisma.$disconnect();
}

applyIndexes()
  .then(() => {
    console.log('\n✅ Index application complete!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Failed to apply indexes:', error);
    process.exit(1);
  });
