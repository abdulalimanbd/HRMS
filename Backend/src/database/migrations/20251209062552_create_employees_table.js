/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
  return knex.schema.createTable('employees', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.string('employee_id').unique().notNullable(); // যেমন: EMP-001
    table.string('first_name').notNullable();
    table.string('last_name').notNullable();
    table.string('email').unique().nullable();
    table.string('phone').nullable();
    table.string('designation').nullable(); // পদবী
    table.string('department').nullable();
    table.date('joining_date').nullable();
    table.decimal('basic_salary', 14, 2).defaultTo(0);
    table.enu('status', ['active', 'inactive']).defaultTo('active');
    table.string('address').nullable();
    table.timestamps(true, true);
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
  return knex.schema.dropTableIfExists('employees');
};