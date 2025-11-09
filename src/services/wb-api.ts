import env from "#config/env/env.js";
import { WBApiTariffData, WBApiResponse } from "#types/tariffs.js";

export class WBApiClient {
    private readonly baseUrl = "https://common-api.wildberries.ru/api/v1";

    private readonly apiToken: string;

    constructor() {
        this.apiToken = env.WB_API_TOKEN;
    }

    async getTariffs(): Promise<WBApiResponse> {
        const today = new Date().toISOString().split("T")[0]; // YYYY-MM-DD
        const url = `${this.baseUrl}/tariffs/box?date=${today}`;

        const response = await fetch(url, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${this.apiToken}`,
                "Content-Type": "application/json",

                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:128.0) Gecko/20100101 Firefox/128.0",
                "Accept": "application/json",
                "Accept-Language": "ru-RU,ru;q=0.8,en-US;q=0.5,en;q=0.3",
                "Connection": "keep-alive",
                "Pragma": "no-cache",
                "Cache-Control": "no-cache",
            },
        });

        if (!response.ok) {
            throw new Error(`WB API error: ${response.status} ${response.statusText}`);
        }

        return response.json();
    }
}

export const wbApiClient = new WBApiClient();
