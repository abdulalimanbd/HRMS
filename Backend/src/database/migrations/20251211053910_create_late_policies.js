exports.up = function(knex) {
  return knex.schema.createTable('late_policies', (table) => {
    table.increments('id').primary();
    table.date('effective_from').notNullable(); // কবে থেকে চালু
    table.string('penalty_type').defaultTo('salary'); // salary / leave
    table.string('calc_method').defaultTo('monthly'); // monthly / consecutive
    table.integer('deduct_leave_id').nullable(); // leave type id
    table.boolean('is_active').defaultTo(true);
    table.timestamps(true, true);
  });
};

exports.down = function(knex) {
  return knex.schema.dropTableIfExists('late_policies');
};