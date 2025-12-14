exports.up = function(knex) {
  return knex.schema.createTable('salary_advances', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('employee_id').references('id').inTable('employees');
    table.decimal('amount', 14, 2).notNullable();
    table.string('month_year').notNullable(); // কোন মাসের বেতন থেকে কাটা হবে (e.g., "2025-12")
    table.date('date').defaultTo(knex.fn.now()); // কবে নিল
    table.text('reason').nullable();
    table.timestamps(true, true);
  });
};

exports.down = function(knex) {
  return knex.schema.dropTableIfExists('salary_advances');
};