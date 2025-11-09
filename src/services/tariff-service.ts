import { wbApiClient } from "./wb-api.js";
import { TariffRecord, WBApiTariffData } from "#types/tariffs.js";
import knex from "#postgres/knex.js";

export class TariffService {
    async fetchAndSaveCurrentTariffs(): Promise<void> {
        try {
            const apiResponse = await wbApiClient.getTariffs();
            const { dtNextBox, dtTillMax, warehouseList } = apiResponse.response.data;

            const tariffRecords: Omit<TariffRecord, "id" | "last_updated">[] = [];

            for (const warehouse of warehouseList) {
                // Доставка
                tariffRecords.push(
                    this.createTariffRecord(
                        warehouse,
                        "delivery",
                        dtNextBox,
                        dtTillMax,
                        warehouse.boxDeliveryBase,
                        warehouse.boxDeliveryCoefExpr,
                        warehouse.boxDeliveryLiter,
                    ),
                );

                // Доставка маркетплейс
                tariffRecords.push(
                    this.createTariffRecord(
                        warehouse,
                        "marketplace_delivery",
                        dtNextBox,
                        dtTillMax,
                        warehouse.boxDeliveryMarketplaceBase,
                        warehouse.boxDeliveryMarketplaceCoefExpr,
                        warehouse.boxDeliveryMarketplaceLiter,
                    ),
                );

                // Хранение
                tariffRecords.push(
                    this.createTariffRecord(
                        warehouse,
                        "storage",
                        dtNextBox,
                        dtTillMax,
                        warehouse.boxStorageBase,
                        warehouse.boxStorageCoefExpr,
                        warehouse.boxStorageLiter,
                    ),
                );
            }

            await this.upsertCurrentTariffs(tariffRecords);

            console.log(`Updated ${tariffRecords.length} tariff records`);
        } catch (error) {
            console.error("Error fetching tariffs:", error);
            throw error;
        }
    }

    private createTariffRecord(
        warehouse: WBApiTariffData,
        tariffType: string,
        dtNextBox: string,
        dtTillMax: string,
        baseStr: string,
        coefStr: string,
        literStr: string,
    ): Omit<TariffRecord, "id" | "last_updated"> {
        return {
            warehouse_name: warehouse.warehouseName,
            geo_name: warehouse.geoName,
            tariff_type: tariffType,
            base_price: this.parseDecimal(baseStr),
            coefficient: this.parseDecimal(coefStr),
            liter_price: this.parseDecimal(literStr),
            dt_next_box: dtNextBox || null,
            dt_till_max: dtTillMax || null,
        };
    }

    private parseDecimal(value: string): number {
        return parseFloat(value.replace(",", "."));
    }

    private async upsertCurrentTariffs(records: Omit<TariffRecord, "id" | "last_updated">[]): Promise<void> {
        for (const record of records) {
            await knex("current_tariffs")
                .insert({
                    ...record,
                    last_updated: knex.fn.now(),
                })
                .onConflict(["warehouse_name", "tariff_type"])
                .merge({
                    ...record,
                    last_updated: knex.fn.now(),
                });
        }
    }

    async saveDailyHistory(): Promise<void> {
        try {
            const currentTariffs = await knex("current_tariffs").select("*");

            if (currentTariffs.length === 0) {
                console.log("No current tariffs to save to history");
                return;
            }

            const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD формат

            for (const tariff of currentTariffs) {
                await knex("tariff_history")
                    .insert({
                        warehouse_name: tariff.warehouse_name,
                        geo_name: tariff.geo_name,
                        tariff_type: tariff.tariff_type,
                        base_price: tariff.base_price,
                        coefficient: tariff.coefficient,
                        liter_price: tariff.liter_price,
                        dt_next_box: tariff.dt_next_box || null,
                        dt_till_max: tariff.dt_till_max || null,
                        date_recorded: today,
                        recorded_at: knex.fn.now(),
                    })
                    .onConflict(["warehouse_name", "tariff_type", "date_recorded"])
                    .merge({
                        base_price: tariff.base_price,
                        coefficient: tariff.coefficient,
                        liter_price: tariff.liter_price,
                        dt_next_box: tariff.dt_next_box || null,
                        dt_till_max: tariff.dt_till_max || null,
                        recorded_at: knex.fn.now(),
                    });
            }

            console.log(`Saved/updated ${currentTariffs.length} historical records for ${today}`);
        } catch (error) {
            console.error("Error saving daily history:", error);
            throw error;
        }
    }
}

export const tariffService = new TariffService();
