exports.up = function(knex) {
  return knex.schema.table('employees', (table) => {
    table.integer('device_user_id').unique().nullable(); // ডিভাইসের ইউজার আইডি (যেমন: 1, 2, 50)
  });
};

exports.down = function(knex) {
  return knex.schema.table('employees', (table) => {
    table.dropColumn('device_user_id');
  });
};