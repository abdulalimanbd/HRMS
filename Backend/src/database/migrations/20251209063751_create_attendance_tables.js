/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
  return knex.schema
    // ১. শিফট টেবিল (Shifts)
    .createTable('shifts', (table) => {
      table.increments('id').primary();
      table.string('name').notNullable(); // যেমন: General Shift
      table.time('start_time').notNullable(); // 09:00:00
      table.time('end_time').notNullable();   // 18:00:00
      table.integer('grace_minutes').defaultTo(15); // ১৫ মিনিট পর্যন্ত লেট মাফ
      table.integer('late_after_minutes').defaultTo(15);
      table.timestamps(true, true);
    })

    // ২. ডেইলি এটেন্ডেন্স রিপোর্ট (Daily Summary)
    .createTable('attendances', (table) => {
      table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
      table.uuid('employee_id').references('id').inTable('employees').onDelete('CASCADE');
      table.date('date').notNullable();
      
      table.time('in_time').nullable();
      table.time('out_time').nullable();
      
      table.enu('status', ['present', 'absent', 'late', 'leave', 'holiday']).defaultTo('absent');
      table.integer('late_minutes').defaultTo(0);
      table.integer('overtime_minutes').defaultTo(0);
      
      // একই এমপ্লয়ির একই দিনে যেন একটাই রেকর্ড থাকে
      table.unique(['employee_id', 'date']);
      table.timestamps(true, true);
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
  return knex.schema
    .dropTableIfExists('attendances')
    .dropTableIfExists('shifts');
};