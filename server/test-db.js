const mongoose = require('mongoose');

const uri = 'mongodb+srv://amardighe16_db_user:Amar123456@cluster0.a63c77j.mongodb.net/namrata-chatbot?retryWrites=true&w=majority';

async function testConnection() {
  try {
    console.log('Attempting to connect to MongoDB...');
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000
    });
    console.log('✅ Connection successful!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Connection failed:');
    console.error(err.message);
    process.exit(1);
  }
}

testConnection();
