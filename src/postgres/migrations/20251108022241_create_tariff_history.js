/**
 * @param {import("knex").Knex} knex
 * @returns {Promise<void>}
 */
export async function up(knex) {
    return knex.schema.createTable("tariff_history", (table) => {
        table.increments("id").primary();
        table.string("warehouse_name", 255).notNullable();
        table.string("geo_name", 255);
        table.string("tariff_type", 50).notNullable();

        table.decimal("base_price", 10, 2);
        table.decimal("coefficient", 10, 2);
        table.decimal("liter_price", 10, 2);

        table.date("dt_next_box");
        table.date("dt_till_max");
        table.date("date_recorded").notNullable().defaultTo(knex.fn.now());
        table.timestamp("recorded_at").defaultTo(knex.fn.now());

        table.unique(["warehouse_name", "tariff_type", "date_recorded"]);
        table.foreign("tariff_type").references("type_name").inTable("tariff_types");
    });
}

/**
 * @param {import("knex").Knex} knex
 * @returns {Promise<void>}
 */
export async function down(knex) {
    return knex.schema.dropTable("tariff_history");
}
