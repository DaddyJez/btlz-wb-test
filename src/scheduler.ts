import cron from "node-cron";
import { tariffService } from "#services/tariff-service.js";
import { googleSheetsService } from "#services/google-sheets.js";

export class Scheduler {
    start(): void {
        cron.schedule("0 * * * *", async () => {
            console.log("Starting WB API data fetch...");
            try {
                await tariffService.fetchAndSaveCurrentTariffs();
                console.log("WB API data fetch completed!");
            } catch (error) {
                console.error("WB API fetch failed:", error);
            }
        });

        cron.schedule("3 * * * *", async () => {
            console.log("Starting Google Sheets update...");
            try {
                await googleSheetsService.updateTariffsSheet();
                console.log("Google Sheets update completed!");
            } catch (error) {
                console.error("Google Sheets update failed:", error);
            }
        });

        cron.schedule("0 0 * * *", async () => {
            console.log("Starting daily history save...");
            try {
                await tariffService.saveDailyHistory();
                console.log("Daily history saved!");
            } catch (error) {
                console.error("Daily history save failed:", error);
            }
        });

        console.log("Scheduler started successfully!");
    }
}

export const scheduler = new Scheduler();
