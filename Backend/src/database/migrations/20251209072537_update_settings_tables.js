exports.up = function(knex) {
  return knex.schema.table('company_settings', (table) => {
    table.string('currency_symbol').defaultTo('৳'); // টাকার চিহ্ন
    table.string('weekend').defaultTo('Friday'); // সাপ্তাহিক ছুটি
  });
};

exports.down = function(knex) {
  return knex.schema.table('company_settings', (table) => {
    table.dropColumn('currency_symbol');
    table.dropColumn('weekend');
  });
};