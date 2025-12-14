/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
  return knex.schema.createTable('users', (table) => {
    // প্রাইমারি কী (UUID) - ইউনিক আইডি
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    
    // সাধারণ তথ্য
    table.string('first_name').notNullable();
    table.string('last_name').nullable();
    
    // লগিন তথ্য
    table.string('email').unique().notNullable();
    table.string('password_hash').notNullable();
    
    // রোল এবং পারমিশন
    table.enu('role', ['admin', 'hr', 'manager', 'employee']).defaultTo('employee');
    table.boolean('is_active').defaultTo(true);
    
    // এমপ্লয়ি লিংক (ভবিষ্যতের জন্য)
    table.uuid('employee_id').nullable();
    
    // টাইমস্ট্যাম্প
    table.timestamps(true, true); // created_at, updated_at
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
  return knex.schema.dropTableIfExists('users');
};