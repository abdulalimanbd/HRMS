const bcrypt = require('bcryptjs');

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.seed = async function(knex) {
  // আগের সব ডাটা মুছে ফেলি (যাতে ডুপ্লিকেট না হয়)
  await knex('users').del();

  // পাসওয়ার্ড এনক্রিপ্ট করা (পাসওয়ার্ড: 123456)
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash('123456', salt);

  // অ্যাডমিন ইউজার ইনসার্ট করা
  await knex('users').insert([
    {
      first_name: 'Super',
      last_name: 'Admin',
      email: 'admin@admin.com',
      password_hash: hashedPassword,
      role: 'admin',
      is_active: true
    }
  ]);
};