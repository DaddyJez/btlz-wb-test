/**
 * @param {import("knex").Knex} knex
 * @returns {Promise<void>}
 */
export async function seed(knex) {
    await knex("tariff_types")
        .insert([
            { type_name: "delivery", display_name: "Доставка" },
            { type_name: "marketplace_delivery", display_name: "Доставка маркетплейс" },
            { type_name: "storage", display_name: "Хранение" },
        ])
        .onConflict("type_name")
        .ignore();
}
