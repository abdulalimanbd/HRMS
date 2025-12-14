const knex = require('knex');
const knexFile = require('../../knexfile');

// পরিবেশ অনুযায়ী কনফিগ লোড করা (development বা production)
const environment = process.env.NODE_ENV || 'development';
const config = knexFile[environment];

// Knex ইনস্ট্যান্স তৈরি
const db = knex(config);

// কানেকশন চেক করা (শুধুমাত্র কনসোলে দেখানোর জন্য)
db.raw('SELECT 1')
  .then(() => {
    console.log('-----------------------------------------');
    console.log('✅ PostgreSQL Database Connected Successfully!');
    console.log('-----------------------------------------');
  })
  .catch((err) => {
    console.error('-----------------------------------------');
    console.error('❌ Database Connection Failed!', err.message);
    console.error('Hint: Check .env file for correct password/user');
    console.error('-----------------------------------------');
  });

module.exports = db;