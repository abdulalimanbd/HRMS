exports.seed = async function(knex) {
  await knex('leave_types').del();
  await knex('leave_types').insert([
    { id: 1, name: 'Casual Leave (CL)', max_days_per_year: 10, is_paid: true },
    { id: 2, name: 'Sick Leave (SL)', max_days_per_year: 14, is_paid: true },
    { id: 3, name: 'Unpaid Leave (LWP)', max_days_per_year: 365, is_paid: false }
  ]);
};