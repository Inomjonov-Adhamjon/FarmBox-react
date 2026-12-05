import {
    formatProductQuantity,
    getPricePerBaseUnit,
    getPricePerDisplayUnit,
    getProductPriceForQuantity,
    getProductPriceUnitLabel,
    getProductQuantityStep,
    ProductUnit,
} from "./product.enum";

describe("product quantity units", () => {
    it("uses 100 gram increments and formats the quantity as grams", () => {
        expect(getProductQuantityStep(ProductUnit.GRAM)).toBe(100);
        expect(formatProductQuantity(100, ProductUnit.GRAM)).toBe("100 g");
    });

    it("keeps other product units at single-unit increments", () => {
        expect(getProductQuantityStep(ProductUnit.KG)).toBe(1);
        expect(formatProductQuantity(2, ProductUnit.KG)).toBe("2 kg");
    });

    it("treats gram product prices as prices per 100 grams", () => {
        expect(getProductPriceUnitLabel(ProductUnit.GRAM)).toBe("100 g");
        expect(getProductPriceForQuantity(8, 100, ProductUnit.GRAM)).toBe(8);
        expect(getProductPriceForQuantity(8, 200, ProductUnit.GRAM)).toBe(16);
        expect(getPricePerBaseUnit(8, ProductUnit.GRAM)).toBe(0.08);
        expect(getPricePerDisplayUnit(0.08, ProductUnit.GRAM)).toBe(8);
    });

    it("keeps non-gram prices proportional to their product quantity", () => {
        expect(getProductPriceForQuantity(3, 2, ProductUnit.KG)).toBe(6);
        expect(getPricePerBaseUnit(3, ProductUnit.KG)).toBe(3);
    });
});
