/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
  return knex.schema.table('employees', (table) => {
    table.string('bank_name').nullable();
    table.string('bank_branch').nullable();
    table.string('bank_routing_no').nullable(); // রাউটিং নম্বর
    table.string('bank_account_no').nullable(); // একাউন্ট নম্বর
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
  return knex.schema.table('employees', (table) => {
    table.dropColumn('bank_name');
    table.dropColumn('bank_branch');
    table.dropColumn('bank_routing_no');
    table.dropColumn('bank_account_no');
  });
};