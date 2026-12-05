export enum ProductType {
    VEGETABLE = "VEGETABLE",
    FRUIT = "FRUIT",
    MEAT = "MEAT",
    DAIRY = "DAIRY",
    BREAD = "BREAD",
}

export enum ProductUnit {
    KG = "KG",
    GRAM = "GRAM",
    LITER = "LITER",
    ML = "ML",
    PIECE = "PIECE",
    BOX = "BOX",
}

export const getProductQuantityStep = (unit?: ProductUnit): number =>
    unit === ProductUnit.GRAM ? 100 : 1;

export const getProductPriceUnitLabel = (unit?: ProductUnit): string =>
    unit === ProductUnit.GRAM ? "100 g" : unit?.toLowerCase() ?? "";

export const getProductPriceForQuantity = (
    pricePerUnit: number,
    quantity: number,
    unit?: ProductUnit,
): number => pricePerUnit * quantity / (unit === ProductUnit.GRAM ? 100 : 1);

export const getPricePerBaseUnit = (pricePerUnit: number, unit?: ProductUnit): number =>
    pricePerUnit / (unit === ProductUnit.GRAM ? 100 : 1);

export const getPricePerDisplayUnit = (pricePerBaseUnit: number, unit?: ProductUnit): number =>
    pricePerBaseUnit * (unit === ProductUnit.GRAM ? 100 : 1);

export const formatProductQuantity = (quantity: number, unit?: ProductUnit): string => {
    const unitLabel = unit === ProductUnit.GRAM ? "g" : unit?.toLowerCase();
    return unitLabel ? `${quantity} ${unitLabel}` : `${quantity}`;
};

export enum ProductStatus {
    ACTIVE = "ACTIVE",
    PAUSE = "PAUSE",
    SOLD_OUT = "SOLD_OUT",
}
