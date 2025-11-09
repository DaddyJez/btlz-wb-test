export interface WBApiTariffData {
    boxDeliveryBase: string;
    boxDeliveryCoefExpr: string;
    boxDeliveryLiter: string;
    boxDeliveryMarketplaceBase: string;
    boxDeliveryMarketplaceCoefExpr: string;
    boxDeliveryMarketplaceLiter: string;
    boxStorageBase: string;
    boxStorageCoefExpr: string;
    boxStorageLiter: string;
    geoName: string;
    warehouseName: string;
}

export interface WBApiResponse {
    response: {
        data: {
            dtNextBox: string;
            dtTillMax: string;
            warehouseList: WBApiTariffData[];
        };
    };
}

export interface TariffType {
    id: number;
    type_name: string;
    display_name: string;
}

export interface TariffRecord {
    id?: number;
    warehouse_name: string;
    geo_name: string;
    tariff_type: string;
    base_price: number;
    coefficient: number;
    liter_price: number;
    dt_next_box: string | null;
    dt_till_max: string | null;
    last_updated?: string;
}

export interface TariffHistory {
    id?: number;
    warehouse_name: string;
    geo_name: string;
    tariff_type: string;
    base_price: number;
    coefficient: number;
    liter_price: number;
    dt_next_box: string;
    dt_till_max: string;
    date_recorded: string;
    recorded_at?: string;
}
