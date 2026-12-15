import { Route, Switch, useLocation, useParams, useRouteMatch } from "react-router-dom";
import ChosenProduct from "./ChosenProduct";
import Products from "./Products";
import StoreProducts from "./StoreProducts";
import "../../../css/products.css";
import { CartItem } from "../../../lib/types/search";

interface ProductsPageProps {
    onAdd: (item: CartItem) => void
}

function StoreProductsRoute({ onAdd }: ProductsPageProps) {
    const { storeId } = useParams<{ storeId: string }>();
    return <StoreProducts storeId={storeId} onAdd={onAdd} />;
}

export default function ProductsPage(props: ProductsPageProps) {
    const { onAdd } = props;
    const products = useRouteMatch();
    const location = useLocation();
    const queryStoreId = new URLSearchParams(location.search).get("storeId");

    return (
        <div className={"products-page"}>
            <Switch>
                <Route path={`${products.path}/store/:storeId`}>
                    <StoreProductsRoute onAdd={onAdd} />
                </Route>
                <Route path={`${products.path}/:productId`}>
                    <ChosenProduct onAdd={onAdd} />
                </Route>
                <Route exact path={`${products.path}`}>
                    {queryStoreId
                        ? <StoreProducts storeId={queryStoreId} onAdd={onAdd} />
                        : <Products onAdd={onAdd} />}
                </Route>
            </Switch>
        </div>
    );
}
