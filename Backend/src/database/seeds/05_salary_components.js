/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.seed = async function(knex) {
  // ১. আগের সব ডাটা মুছে ফেলি
  await knex('salary_components').del();

  // ২. হার্ড-কোড করা ডাটা ইনসার্ট
  await knex('salary_components').insert([
    { id: 1, name: 'Basic Salary', type: 'earning', is_active: true },
    { id: 2, name: 'House Rent', type: 'earning', is_active: true },
    { id: 3, name: 'Medical Allowance', type: 'earning', is_active: true },
    { id: 4, name: 'Conveyance', type: 'earning', is_active: true },
    { id: 5, name: 'Tax', type: 'deduction', is_active: true }
  ]);

  // ৩. [ফিক্স] ডাটাবেসের অটো-কাউন্টার রিসেট করা
  // এটি ডাটাবেসকে বলে দেবে সর্বশেষ ID কত ছিল, যাতে এরপর থেকে গণনা শুরু হয়
  await knex.raw("SELECT setval('salary_components_id_seq', (SELECT MAX(id) FROM salary_components))");
};