/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
  return knex.schema
    // ১. ছুটির ধরণ (Leave Types)
    .createTable('leave_types', (table) => {
      table.increments('id').primary();
      table.string('name').notNullable(); // Sick, Casual, Earned
      table.integer('max_days_per_year').defaultTo(10);
      table.boolean('is_paid').defaultTo(true); // বেতন কাটা যাবে কি না
    })

    // ২. ছুটির আবেদন (Applications)
    .createTable('leave_applications', (table) => {
      table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
      table.uuid('employee_id').references('id').inTable('employees').onDelete('CASCADE');
      table.integer('leave_type_id').references('id').inTable('leave_types');
      
      table.date('start_date').notNullable();
      table.date('end_date').notNullable();
      table.integer('days_count').notNullable(); // মোট কত দিন
      
      table.text('reason').nullable();
      table.enu('status', ['pending', 'approved', 'rejected']).defaultTo('pending');
      table.text('admin_remark').nullable(); // রিজেক্ট করলে কারণ লেখা যাবে
      
      table.timestamps(true, true);
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
  return knex.schema
    .dropTableIfExists('leave_applications')
    .dropTableIfExists('leave_types');
};