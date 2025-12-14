/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
  return knex.schema
    // ১. মাসিক পে-রোল লিস্ট (Payrun Header)
    .createTable('payruns', (table) => {
      table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
      table.string('month_year').notNullable(); // Format: "2025-11"
      table.enu('status', ['draft', 'locked', 'paid']).defaultTo('draft');
      table.text('note').nullable();
      table.timestamps(true, true);
    })

    // ২. প্রতি এমপ্লয়ির বেতন ডিটেইলস (Payrun Items)
    .createTable('payrun_items', (table) => {
      table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
      table.uuid('payrun_id').references('id').inTable('payruns').onDelete('CASCADE');
      table.uuid('employee_id').references('id').inTable('employees');
      
      // মূল হিসাব
      table.decimal('gross_salary', 14, 2).defaultTo(0);
      table.decimal('total_additions', 14, 2).defaultTo(0);
      table.decimal('total_deductions', 14, 2).defaultTo(0);
      table.decimal('net_payable', 14, 2).defaultTo(0);
      
      // বিস্তারিত (ব্রেকডাউন JSON আকারে সেভ থাকবে, যাতে ভবিষ্যতে প্রমাণ থাকে)
      table.jsonb('salary_breakdown'); 
      
      table.timestamps(true, true);
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
  return knex.schema
    .dropTableIfExists('payrun_items')
    .dropTableIfExists('payruns');
};