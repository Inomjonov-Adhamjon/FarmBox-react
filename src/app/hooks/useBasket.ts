import { useState } from "react";
import { CartItem } from "../../lib/types/search";
import { getProductQuantityStep } from "../../lib/enums/product.enum";

const useBasket = () => {
    const cartJson: string | null = localStorage.getItem("cartData");
    const currentCart: CartItem[] = cartJson ? JSON.parse(cartJson) : []
    const [cartItems, setcartItems] = useState<CartItem[]>(currentCart);

    const onAdd = (input: CartItem) => {
        const exist = cartItems.find((item: CartItem) => item._id === input._id);
        const quantityStep = getProductQuantityStep(input.productUnit);

        if (exist) {
            const cartUpdate = cartItems.map((item: CartItem) =>
                item._id === input._id
                    ? {
                        ...exist,
                        productUnit: input.productUnit ?? exist.productUnit,
                        quantity: exist.quantity + quantityStep,
                    }
                    : item
            );
            setcartItems(cartUpdate);
            localStorage.setItem("cartData", JSON.stringify(cartUpdate));
        } else {
            const cartUpdate = [...cartItems, { ...input, quantity: quantityStep }];
            setcartItems(cartUpdate);
            localStorage.setItem("cartData", JSON.stringify(cartUpdate));
        }
    };


    const onRemove = (input: CartItem) => {
        const exist = cartItems.find((item: CartItem) => item._id === input._id);
        if (!exist) return;
        const quantityStep = getProductQuantityStep(exist.productUnit);

        if (exist.quantity <= quantityStep) {
            const cartUpdate = cartItems.filter(
                (item: CartItem) => item._id !== input._id);
            setcartItems(cartUpdate);
            localStorage.setItem("cartData", JSON.stringify(cartUpdate));
        } else {
            const cartUpdate = cartItems.map((item: CartItem) =>
                item._id === input._id
                    ? { ...exist, quantity: exist.quantity - quantityStep }
                    : item
            );
            setcartItems(cartUpdate);
            localStorage.setItem("cartData", JSON.stringify(cartUpdate));
        };
    };

    const onDelete = (input: CartItem) => {
        const cartUpdate = cartItems.filter(
            (item: CartItem) => item._id !== input._id
        );
        setcartItems(cartUpdate);
        localStorage.setItem("cartData", JSON.stringify(cartUpdate));
    };

    const onDeleteAll = () => {
        setcartItems([]);
        localStorage.removeItem("cartData");

    }


    return {
        cartItems,
        onAdd,
        onRemove,
        onDelete,
        onDeleteAll,
    }
};

export default useBasket