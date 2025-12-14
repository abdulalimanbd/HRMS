exports.seed = async function(knex) {
  await knex('shifts').del();
  await knex('shifts').insert([
    {
      id: 1,
      name: 'General Shift',
      start_time: '09:00:00',
      end_time: '18:00:00',
      grace_minutes: 15,
      late_after_minutes: 15
    }
  ]);
};