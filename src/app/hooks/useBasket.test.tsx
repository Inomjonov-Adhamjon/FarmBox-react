import React from "react";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { ProductUnit } from "../../lib/enums/product.enum";
import { CartItem } from "../../lib/types/search";
import useBasket from "./useBasket";

const gramItem: CartItem = {
    _id: "gram-product",
    quantity: 100,
    name: "Cheese",
    price: 2,
    image: "",
    productUnit: ProductUnit.GRAM,
};

function BasketHarness() {
    const { cartItems, onAdd, onRemove } = useBasket();

    return (
        <>
            <button onClick={() => onAdd(gramItem)}>Add grams</button>
            <button onClick={() => onRemove(gramItem)}>Remove grams</button>
            <output data-testid="quantity">{cartItems[0]?.quantity ?? 0}</output>
        </>
    );
}

describe("useBasket gram quantities", () => {
    beforeEach(() => localStorage.clear());
    afterEach(() => {
        cleanup();
        localStorage.clear();
    });

    it("adds and removes products in 100-gram increments", () => {
        const { getByText, getByTestId } = render(<BasketHarness />);
        fireEvent.click(getByText("Add grams"));
        expect(getByTestId("quantity").textContent).toBe("100");

        fireEvent.click(getByText("Add grams"));
        expect(getByTestId("quantity").textContent).toBe("200");

        fireEvent.click(getByText("Remove grams"));
        expect(getByTestId("quantity").textContent).toBe("100");

        fireEvent.click(getByText("Remove grams"));
        expect(getByTestId("quantity").textContent).toBe("0");
    });
});
