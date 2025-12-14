exports.up = function(knex) {
  return knex.schema.table('company_settings', (table) => {
    // 'monthly' = মোট ৩ দিন, 'consecutive' = পরপর ৩ দিন
    table.string('late_calc_method').defaultTo('monthly'); 
  });
};

exports.down = function(knex) {
  return knex.schema.table('company_settings', (table) => {
    table.dropColumn('late_calc_method');
  });
};