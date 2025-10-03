#!/usr/bin/env node

/**
 * Database Setup Script for MCP Appointment Booking
 * 
 * This script helps you set up the database for the appointment booking system.
 * Run this script before using the MCP server.
 */

const { execSync } = require('child_process');
const fs = require('fs');

console.log('🚀 Setting up MCP Appointment Booking Database...\n');

// Check if .env file exists
if (!fs.existsSync('.env')) {
  console.log('📝 Creating .env file...');
  
  const envContent = `# Database Configuration
DATABASE_URL="postgresql://postgres:password@localhost:5432/appointment_db"

# Instructions:
# 1. Update the DATABASE_URL with your PostgreSQL credentials
# 2. Make sure PostgreSQL is running on your system
# 3. Create a database named 'appointment_db' (or update the URL accordingly)
# 4. Run 'npm run db:push' to create the database tables
`;

  try {
    fs.writeFileSync('.env', envContent);
    console.log('✅ .env file created successfully!');
  } catch (error) {
    console.log('❌ Error creating .env file:', error.message);
  }
} else {
  console.log('✅ .env file already exists');
}

console.log('\n📋 Next steps:');
console.log('1. Update the DATABASE_URL in .env with your PostgreSQL credentials');
console.log('2. Make sure PostgreSQL is running on your system');
console.log('3. Create a database named "appointment_db" (or update the URL accordingly)');
console.log('4. Run: npm run db:push');
console.log('5. Run: npm run build');
console.log('6. Start your MCP server');

console.log('\n🔧 Example PostgreSQL setup commands:');
console.log('sudo -u postgres psql');
console.log('CREATE DATABASE appointment_db;');
console.log('CREATE USER appointment_user WITH PASSWORD \'your_password\';');
console.log('GRANT ALL PRIVILEGES ON DATABASE appointment_db TO appointment_user;');
console.log('\\q');

console.log('\n✨ Setup complete!');
