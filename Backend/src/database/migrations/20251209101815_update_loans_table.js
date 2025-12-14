exports.up = function(knex) {
  return knex.schema.table('salary_advances', (table) => {
    table.integer('installments').defaultTo(1); // কত কিস্তিতে শোধ হবে (যেমন: 10)
    table.decimal('monthly_deduction', 14, 2).defaultTo(0); // প্রতি মাসে কত কাটবে (যেমন: 5000)
    table.decimal('paid_amount', 14, 2).defaultTo(0); // কত শোধ হয়েছে
    table.enu('status', ['running', 'completed']).defaultTo('running'); // লোন স্ট্যাটাস
    
    // আগের month_year কলামটি আমরা ড্রপ করতে পারি বা রেখে দিতে পারি (কবে থেকে শুরু হবে)
    // আমরা start_month হিসেবে month_year কে ব্যবহার করবো
  });
};

exports.down = function(knex) {
  return knex.schema.table('salary_advances', (table) => {
    table.dropColumn('installments');
    table.dropColumn('monthly_deduction');
    table.dropColumn('paid_amount');
    table.dropColumn('status');
  });
};