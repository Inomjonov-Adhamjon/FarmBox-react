import React, { useEffect } from "react"
import Statistics from "./Statistics";
import PopularProducts from "./PopularProducts";
import NewProducts from "./NewProducts";
import Advertisement from "./Advertisement";
import TopStores from "./TopStores";
import Events from "./Events";
import "../../../css/home.css"

import { useDispatch } from "react-redux";
import { AppDispatch } from "../../store";
import { setNewProducts, setPopularProducts, setTopStores } from "./slice";
import { CartItem } from "../../../lib/types/search";
import ProductService from "../../services/Product.Service";
import MemberService from "../../services/Member.Service";

interface HomePageProps {
    onAdd: (item: CartItem) => void;
}

export default function HomePage({ onAdd }: HomePageProps) {
    const dispatch = useDispatch<AppDispatch>();

    useEffect(() => {
        // Backend server data fetch => Data

        const product = new ProductService();
        product.getProducts({
            page: 1,
            limit: 4,
            order: "productViews"
        })
            .then(data => dispatch(setPopularProducts(data)))
            .catch(err => console.log(err));

        product.getProducts({
            page: 1,
            limit: 4,
            order: "createdAt"
        })
            .then(data => dispatch(setNewProducts(data)))
            .catch(err => console.log(err));

        const member = new MemberService();

        member.getTopStores()
            .then(data => dispatch(setTopStores(data)))
            .catch(err => console.log(err))
    }, [dispatch])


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
