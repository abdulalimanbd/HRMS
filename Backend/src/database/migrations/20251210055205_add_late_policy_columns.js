exports.up = function(knex) {
  return knex.schema
    // ১. কোম্পানি সেটিংসে পলিসি যোগ করা
    .table('company_settings', (table) => {
      table.boolean('late_rule_enabled').defaultTo(false); // রুল অন/অফ
      table.string('late_penalty_type').defaultTo('salary'); // 'salary' or 'leave'
      table.integer('late_deduct_leave_id').nullable(); // কোন লিভ থেকে কাটবে
      table.date('late_rule_effective_from').nullable(); // কবে থেকে কার্যকর
    })
    // ২. এটেন্ডেন্স টেবিলে 'Waive' অপশন যোগ করা (বস চাইলে লেট মাফ করতে পারে)
    .table('attendances', (table) => {
      table.boolean('is_late_waived').defaultTo(false); 
    });
};

exports.down = function(knex) {
  return knex.schema
    .table('company_settings', (table) => {
      table.dropColumn('late_rule_enabled');
      table.dropColumn('late_penalty_type');
      table.dropColumn('late_deduct_leave_id');
      table.dropColumn('late_rule_effective_from');
    })
    .table('attendances', (table) => {
      table.dropColumn('is_late_waived');
    });
};