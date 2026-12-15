import { useEffect, useState } from "react";
import { CartItem } from "../../lib/types/search";
import { getProductQuantityStep } from "../../lib/enums/product.enum";
import ProductService from "../services/Product.Service";
import { getProductCoupon } from "../../lib/utils/productCoupon";

const useBasket = () => {
    const cartJson: string | null = localStorage.getItem("cartData");
    const currentCart: CartItem[] = cartJson ? JSON.parse(cartJson) : []
    const [cartItems, setcartItems] = useState<CartItem[]>(currentCart);

    useEffect(() => {
        const itemsToHydrate = cartItems.filter(
            (item) => item.couponCode && !item.couponDetails
        );
        if (itemsToHydrate.length === 0) return;

        let isCurrent = true;
        Promise.all(itemsToHydrate.map(async (item) => {
            try {
                const product = await new ProductService().getProduct(item._id);
                const coupon = getProductCoupon(product.couponId);
                if (!coupon || coupon.couponCode.toUpperCase() !== item.couponCode?.toUpperCase()) {
                    return null;
                }
                return {
                    productId: item._id,
                    storeId: product.storeId ?? item.storeId,
                    couponCode: coupon.couponCode,
                    couponDetails: coupon,
                };
            } catch (error) {
                console.warn(`Could not refresh coupon details for cart item ${item._id}:`, error);
                return null;
            }
        })).then((updates) => {
            if (!isCurrent) return;
            const byProductId = new Map<string, NonNullable<(typeof updates)[number]>>();
            updates.forEach((update) => {
                if (update) byProductId.set(update.productId, update);
            });
            if (byProductId.size === 0) return;

            setcartItems((current) => {
                const hydrated = current.map((item) => {
                    const update = byProductId.get(item._id);
                    return update ? { ...item, ...update } : item;
                });
                localStorage.setItem("cartData", JSON.stringify(hydrated));
                return hydrated;
            });
        });

        return () => {
            isCurrent = false;
        };
    }, [cartItems]);

    const onAdd = (input: CartItem) => {
        const exist = cartItems.find((item: CartItem) => item._id === input._id);
        const quantityStep = getProductQuantityStep(input.productUnit);

        if (exist) {
            const cartUpdate = cartItems.map((item: CartItem) =>
                item._id === input._id
                    ? {
                        ...exist,
                        productUnit: input.productUnit ?? exist.productUnit,
                        storeId: input.storeId ?? exist.storeId,
                        couponCode: input.couponCode ?? exist.couponCode,
                        couponDetails: input.couponDetails ?? exist.couponDetails,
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
