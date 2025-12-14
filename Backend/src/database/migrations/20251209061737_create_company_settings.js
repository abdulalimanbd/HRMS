/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
  return knex.schema.createTable('company_settings', (table) => {
    table.increments('id').primary(); // একটাই রো থাকবে (ID: 1)
    table.string('company_name').notNullable();
    table.string('address').nullable();
    table.string('phone').nullable();
    table.string('email').nullable();
    table.string('website').nullable();
    table.timestamps(true, true);
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
  return knex.schema.dropTableIfExists('company_settings');
};