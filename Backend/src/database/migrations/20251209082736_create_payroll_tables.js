/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
  return knex.schema
    // ১. বেতনের খাতসমূহ (Heads/Components)
    .createTable('salary_components', (table) => {
      table.increments('id').primary();
      table.string('name').notNullable(); // Basic, House Rent
      table.enu('type', ['earning', 'deduction']).defaultTo('earning'); // আয় না কর্তন
      table.boolean('is_active').defaultTo(true);
      table.timestamps(true, true);
    })

    // ২. এমপ্লয়ির বেতন কাঠামো (Salary Structure)
    .createTable('employee_salaries', (table) => {
      table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
      table.uuid('employee_id').references('id').inTable('employees').onDelete('CASCADE');
      table.decimal('gross_salary', 14, 2).notNullable(); // মোট বেতন
      table.jsonb('breakdown'); // বিস্তারিত (কোন খাতে কত) - JSON আকারে রাখবো
      table.date('effective_from').notNullable();
      table.timestamps(true, true);
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
  return knex.schema
    .dropTableIfExists('employee_salaries')
    .dropTableIfExists('salary_components');
};