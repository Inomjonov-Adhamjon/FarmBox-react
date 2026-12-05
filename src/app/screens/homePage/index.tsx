import React, { useEffect } from "react"
import Statistics from "./Statistics";
import PopularProducts from "./PopularProducts";
import NewProducts from "./NewProducts";
import Advertisement from "./Advertisement";
import TopStores from "./TopStores";
import Events from "./Events";
import "../../../css/home.css"

import { useDispatch } from "react-redux";
import { Dispatch } from "@reduxjs/toolkit"
import { setNewProducts, setPopularProducts, setTopStores } from "./slice";
import { Product } from "../../../lib/types/product";
import { CartItem } from "../../../lib/types/search";
import ProductService from "../../services/Product.Service";
import MemberService from "../../services/Member.Service";
import { Store } from "../../../lib/types/member";

/**  Redux Slice and Selector**/
const actionDispatch = (dispatch: Dispatch) => ({
    setPopularProducts: (data: Product[]) => dispatch(setPopularProducts(data)),
    setNewProducts: (data: Product[]) => dispatch(setNewProducts(data)),
    setTopStores: (data: Store[]) => dispatch(setTopStores(data)),
});

interface HomePageProps {
    onAdd: (item: CartItem) => void;
}

export default function HomePage({ onAdd }: HomePageProps) {
    const { setPopularProducts, setNewProducts, setTopStores } = actionDispatch(useDispatch());

    useEffect(() => {
        // Backend server data fetch => Data

        const product = new ProductService();
        product.getProducts({
            page: 1,
            limit: 4,
            order: "productViews"
        })
            .then(data => setPopularProducts(data))
            .catch(err => console.log(err));

        product.getProducts({
            page: 1,
            limit: 4,
            order: "createdAt"
        })
            .then(data => setNewProducts(data))
            .catch(err => console.log(err));

        const member = new MemberService();

        member.getTopStores()
            .then(data => setTopStores(data))
            .catch(err => console.log(err))
    }, [])


    return (<div className="homepage">
        <Statistics />
        <PopularProducts onAdd={onAdd} />
        <NewProducts onAdd={onAdd} />
        <Advertisement />
        <TopStores />
        <Events />
    </div>
    );
}