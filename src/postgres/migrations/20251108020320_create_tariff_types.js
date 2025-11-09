/**
 * @param {import("knex").Knex} knex
 * @returns {Promise<void>}
 */
export async function up(knex) {
    return knex.schema.createTable("tariff_types", (table) => {
        table.increments("id").primary();
        table.string("type_name", 50).notNullable().unique();
        table.string("display_name", 100).notNullable();
        table.timestamps(true, true);
    });
}

/**
 * @param {import("knex").Knex} knex
 * @returns {Promise<void>}
 */
export async function down(knex) {
    return knex.schema.dropTable("tariff_types");
}
