/* eslint-disable @typescript-eslint/no-require-imports */
require('dotenv').config({ path: '.env.local' });
const postgres = require('postgres');

async function testConnection() {
  try {
    console.log('Database URL:', process.env.DATABASE_URL ? 'Set (length: ' + process.env.DATABASE_URL.length + ')' : 'Not set');
    
    if (!process.env.DATABASE_URL) {
      throw new Error('DATABASE_URL is not set in environment');
    }
    
    const client = postgres(process.env.DATABASE_URL);
    const result = await client`SELECT NOW()`;
    console.log('✅ Connection successful!');
    console.log('Current time:', result[0].now);
    await client.end();
    process.exit(0);
  } catch (err) {
    console.error('❌ Connection error:', err.message);
    console.error('Stack:', err.stack);
    process.exit(1);
  }
}

testConnection();
