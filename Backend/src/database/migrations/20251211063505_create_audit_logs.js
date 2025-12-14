exports.up = function(knex) {
  return knex.schema.createTable('audit_logs', (table) => {
    table.increments('id').primary();
    table.string('action').notNullable(); // e.g., CREATE, UPDATE, DELETE
    table.string('module').notNullable(); // e.g., PAYROLL, EMPLOYEE
    table.string('description').notNullable(); // e.g., "Generated Salary for Dec 2025"
    table.string('user_name').nullable(); // Who did it?
    table.string('ip_address').nullable(); 
    table.timestamp('created_at').defaultTo(knex.fn.now());
  });
};

exports.down = function(knex) {
  return knex.schema.dropTableIfExists('audit_logs');
};