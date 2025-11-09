import { google } from "googleapis";
import env from "#config/env/env.js";
import knex from "#postgres/knex.js";

export class GoogleSheetsService {
    private sheets;
    private spreadSheetId: string;

    constructor() {
        const auth = new google.auth.GoogleAuth({
            keyFile: env.GOOGLE_SHEETS_CREDENTIALS_PATH,
            scopes: ["https://www.googleapis.com/auth/spreadsheets"],
        });

        this.sheets = google.sheets({ version: "v4", auth });
        this.spreadSheetId = env.GOOGLE_SHEET_ID;
    }

    async updateTariffsSheet(): Promise<void> {
        try {
            const tariffs = await this.getCurrentTariffs();
            const sheetData = this.formatTariffsForSheet(tariffs);
            await this.clearSheet();
            await this.updateSheetData(sheetData);

            console.log(`Updated Google Sheet with ${tariffs.length} tariff records`);
        } catch (error) {
            console.error("Error updating Google Sheets:", error);
            throw error;
        }
    }

    private async getCurrentTariffs() {
        return await knex("current_tariffs")
            .select("warehouse_name", "geo_name", "tariff_type", "base_price", "coefficient", "liter_price", "dt_next_box", "dt_till_max", "last_updated")
            .orderBy("coefficient", "asc");
    }

    private formatDateForMoscow(dateString: string | null): string {
        if (!dateString) return "";

        const date = new Date(dateString);

        // Конвертация в МСК (UTC+3)
        date.setHours(date.getHours() + 3);

        // Формат: DD.MM.YYYY HH:MM
        const day = date.getDate().toString().padStart(2, "0");
        const month = (date.getMonth() + 1).toString().padStart(2, "0");
        const year = date.getFullYear();
        const hours = date.getHours().toString().padStart(2, "0");
        const minutes = date.getMinutes().toString().padStart(2, "0");

        return `${day}.${month}.${year} в ${hours}:${minutes}`;
    }

    private formatTariffsForSheet(tariffs: any[]): string[][] {
        // Заголовки
        const headers = [
            "Склад",
            "Регион",
            "Тип тарифа",
            "Базовая цена",
            "Коэффициент",
            "Цена за литр",
            "Дата следующего обновления",
            "Дата окончания",
            "Последнее обновление",
        ];

        // Данные
        const rows = tariffs.map((tariff) => [
            tariff.warehouse_name,
            tariff.geo_name,
            this.getTariffTypeDisplayName(tariff.tariff_type),
            tariff.base_price?.toString() || "",
            tariff.coefficient?.toString() || "",
            tariff.liter_price?.toString() || "",
            // tariff.dt_next_box || "",
            // tariff.dt_till_max || "",
            // tariff.last_updated || "",
            this.formatDateForMoscow(tariff.dt_next_box),
            this.formatDateForMoscow(tariff.dt_till_max),
            this.formatDateForMoscow(tariff.last_updated),
        ]);

        return [headers, ...rows];
    }

    private getTariffTypeDisplayName(type: string): string {
        const typeMap: Record<string, string> = {
            "delivery": "Доставка",
            "marketplace_delivery": "Доставка маркетплейс",
            "storage": "Хранение",
        };
        return typeMap[type] || type;
    }

    private async clearSheet(): Promise<void> {
        await this.sheets.spreadsheets.values.clear({
            spreadsheetId: this.spreadSheetId,
            range: "stocks_coefs",
        });
    }

    private async updateSheetData(data: string[][]): Promise<void> {
        await this.sheets.spreadsheets.values.update({
            spreadsheetId: this.spreadSheetId,
            range: "stocks_coefs!A1",
            valueInputOption: "RAW",
            requestBody: {
                values: data,
            },
        });
    }
}

export const googleSheetsService = new GoogleSheetsService();
