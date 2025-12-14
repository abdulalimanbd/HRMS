exports.seed = async function(knex) {
  await knex('company_settings').del();
  await knex('company_settings').insert([
    {
      id: 1,
      company_name: 'My Smart Company',
      address: 'Dhaka, Bangladesh',
      phone: '+8801700000000',
      email: 'info@company.com'
    }
  ]);
};