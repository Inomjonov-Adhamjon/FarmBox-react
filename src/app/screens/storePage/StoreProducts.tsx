import axios from "axios";
import { ChangeEvent, FormEvent, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
    Box,
    Button,
    Chip,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    FormControl,
    Grid,
    InputLabel,
    MenuItem,
    Select,
    SelectChangeEvent,
    TextField,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography,
} from "@mui/material";
import ProductService from "../../services/Product.Service";
import { CreateStoreProductInput, Product, UpdateStoreProductInput } from "../../../lib/types/product";
import {
    getProductPriceUnitLabel,
    ProductStatus,
    ProductType,
    ProductUnit,
} from "../../../lib/enums/product.enum";
import { StoreType } from "../../../lib/enums/member.enum";
import { useGlobals } from "../../hooks/useGlobals";
import MemberService from "../../services/Member.Service";
import { serverApi } from "../../../lib/config";
import { AppDispatch, RootState } from "../../store";
import {
    addStoreProduct,
    setStoreCoupons,
    setStoreProducts,
    updateStoreProduct,
} from "./slice";
import {
    selectStoreCoupons,
    selectStoreCouponsLoaded,
    selectStoreProducts,
    selectStoreProductsLoaded,
} from "./selector";
import { clearProductsQueryCache } from "../productsPage/slice";
import ImageWithPlaceholder from "../../components/ImageWithPlaceholder";
import CouponService from "../../services/Coupon.Service";
import { CouponStatus } from "../../../lib/enums/coupon.enum";
import { invalidateHomePageProductCaches } from "../homePage/slice";

const storeProductTypes: Record<StoreType, ProductType> = {
    [StoreType.FRUIT_STORE]: ProductType.FRUIT,
    [StoreType.VEGETABLE_STORE]: ProductType.VEGETABLE,
    [StoreType.MEAT_STORE]: ProductType.MEAT,
    [StoreType.DAIRY_STORE]: ProductType.DAIRY,
    [StoreType.BREAD_STORE]: ProductType.BREAD,
};

const isProductUnit = (value: string): value is ProductUnit =>
    Object.values(ProductUnit).some((unit) => unit === value);

const isProductStatus = (value: string): value is ProductStatus =>
    Object.values(ProductStatus).some((status) => status === value);

const isWaitingForStoreApproval = (error: unknown): boolean => {
    if (!axios.isAxiosError(error) || error.response?.status !== 403) return false;

    const responseData: unknown = error.response.data;
    return typeof responseData === "object" &&
        responseData !== null &&
        "message" in responseData &&
        responseData.message === "Your store is waiting for approval.";
};

const STORE_APPROVAL_MESSAGE =
    "We have received your request. Please wait until your store is approved.";

const createEmptyProductImageSlots = (): (File | null)[] => Array(5).fill(null);

interface ProductFormState {
    productType: ProductType | "";
    productName: string;
    productPrice: string;
    productLeftCount: string;
    productUnit: ProductUnit;
    productDesc: string;
    productStatus: ProductStatus;
    couponId: string;
}

interface ProductEditFormState {
    productName: string;
    productPrice: string;
    productLeftCount: string;
    productDesc: string;
    productStatus: ProductStatus;
    couponId: string;
}

const createInitialProductForm = (productType: ProductType | ""): ProductFormState => ({
    productType,
    productName: "",
    productPrice: "",
    productLeftCount: "",
    productUnit: ProductUnit.KG,
    productDesc: "",
    productStatus: ProductStatus.PAUSE,
    couponId: "",
});

export default function StoreProducts() {
    const { authMember } = useGlobals();
    const storeId = authMember?._id;
    const dispatch = useDispatch<AppDispatch>();
    const products = useSelector((state: RootState) => selectStoreProducts(state, storeId));
    const productsLoaded = useSelector((state: RootState) => selectStoreProductsLoaded(state, storeId));
    const storeCoupons = useSelector((state: RootState) =>
        storeId ? selectStoreCoupons(state, storeId) : []
    );
    const storeCouponsLoaded = useSelector((state: RootState) =>
        storeId ? selectStoreCouponsLoaded(state, storeId) : false
    );
    const [storeType, setStoreType] = useState(authMember?.storeType);
    const initialProductType = storeType ? storeProductTypes[storeType] : "";
    const [loading, setLoading] = useState(!productsLoaded);
    const [loadError, setLoadError] = useState(false);
    const selectableCoupons = storeCoupons.filter((coupon) => coupon.couponStatus === CouponStatus.ACTIVE);
    const [waitingForApproval, setWaitingForApproval] = useState(false);
    const [createDialogOpen, setCreateDialogOpen] = useState(false);
    const [productForm, setProductForm] = useState<ProductFormState>(() => createInitialProductForm(initialProductType));
    const [productImages, setProductImages] = useState<(File | null)[]>(createEmptyProductImageSlots);
    const [productImagePreviews, setProductImagePreviews] = useState<(string | null)[]>(() => Array(5).fill(null));
    const productImagePreviewUrls = useRef<(string | null)[]>(Array(5).fill(null));
    const [creating, setCreating] = useState(false);
    const [formError, setFormError] = useState("");
    const [storeTypeError, setStoreTypeError] = useState(false);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);
    const [editForm, setEditForm] = useState<ProductEditFormState | null>(null);
    const [updating, setUpdating] = useState(false);
    const [editError, setEditError] = useState("");
    const hasCachedProducts = useRef(productsLoaded);

    useEffect(() => () => {
        productImagePreviewUrls.current.forEach((url) => {
            if (url) URL.revokeObjectURL(url);
        });
    }, []);

    useEffect(() => {
        if (!storeId) {
            setLoading(false);
            return;
        }

        let isMounted = true;
        if (!hasCachedProducts.current) setLoading(true);

        new ProductService()
            .getStoreProducts()
            .then((data) => {
                if (!isMounted) return;
                dispatch(setStoreProducts({ storeId, products: data }));
                setWaitingForApproval(false);
                setLoadError(false);
            })
            .catch((error) => {
                console.error("Could not load store products:", error);
                if (!isMounted) return;
                if (isWaitingForStoreApproval(error)) {
                    setWaitingForApproval(true);
                } else if (!hasCachedProducts.current) {
                    setLoadError(true);
                }
            })
            .finally(() => {
                if (isMounted) setLoading(false);
            });

        return () => {
            isMounted = false;
        };
    }, [dispatch, storeId]);

    useEffect(() => {
        if (!storeId || storeCouponsLoaded) return;
        let isMounted = true;
        new CouponService().getStoreCoupons()
            .then((coupons) => {
                if (isMounted) dispatch(setStoreCoupons({ storeId, coupons }));
            })
            .catch((error) => console.error("Could not load store coupons:", error));
        return () => { isMounted = false; };
    }, [dispatch, storeCouponsLoaded, storeId]);

    useEffect(() => {
        if (storeType) return;

        let isMounted = true;
        new MemberService()
            .getCurrentStore()
            .then((store) => {
                if (!isMounted) return;
                setStoreType(store.storeType);
                setProductForm((current) => ({
                    ...current,
                    productType: storeProductTypes[store.storeType],
                }));
            })
            .catch((error) => {
                console.error("Could not load store category:", error);
                if (!isMounted) return;
                if (isWaitingForStoreApproval(error)) setWaitingForApproval(true);
                else setStoreTypeError(true);
            });

        return () => {
            isMounted = false;
        };
    }, [storeType]);

    const updateFormField = <K extends keyof ProductFormState>(field: K, value: ProductFormState[K]) => {
        setProductForm((current) => ({ ...current, [field]: value }));
    };

    const handleProductUnitChange = (event: SelectChangeEvent<ProductUnit>) => {
        const unit = event.target.value;
        if (!isProductUnit(unit)) {
            setFormError("Select a valid product unit.");
            return;
        }
        updateFormField("productUnit", unit);
    };

    const handleEditProduct = (product: Product) => {
        setEditingProduct(product);
        setEditForm({
            productName: product.productName,
            productPrice: String(product.productPrice),
            productLeftCount: String(product.productLeftCount),
            productDesc: product.productDesc ?? "",
            productStatus: product.productStatus,
            couponId: typeof product.couponId === "string"
                ? product.couponId
                : product.couponId?._id ?? product.couponId?.couponId ?? "",
        });
        setEditError("");
    };

    const handleEditStatusChange = (event: SelectChangeEvent<ProductStatus>) => {
        const status = event.target.value;
        if (!isProductStatus(status)) {
            setEditError("Select a valid product status.");
            return;
        }
        setEditForm((current) => current
            ? { ...current, productStatus: status }
            : current
        );
    };

    const handleUpdateProduct = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!editingProduct || !editForm) return;

        const price = Number(editForm.productPrice);
        const stockCount = Number(editForm.productLeftCount);
        if (!editForm.productName.trim()) {
            setEditError("Enter a product name.");
            return;
        }
        if (!Number.isFinite(price) || price <= 0) {
            setEditError("Enter a price greater than zero.");
            return;
        }
        if (!Number.isInteger(stockCount) || stockCount < 0) {
            setEditError("Enter a whole number of items in stock.");
            return;
        }

        setUpdating(true);
        setEditError("");
        try {
            const input: UpdateStoreProductInput = {
                productName: editForm.productName.trim(),
                productPrice: price,
                productLeftCount: stockCount,
                productDesc: editForm.productDesc.trim(),
                productStatus: editForm.productStatus,
                couponId: editForm.couponId || null,
            };
            const updatedProduct = await new ProductService().updateStoreProduct(editingProduct._id, input);
            if (storeId) dispatch(updateStoreProduct({ storeId, product: updatedProduct }));
            dispatch(clearProductsQueryCache());
            dispatch(invalidateHomePageProductCaches());
            setEditingProduct(null);
            setEditForm(null);
        } catch (error) {
            console.error("Could not update store product:", error);
            if (isWaitingForStoreApproval(error)) {
                setWaitingForApproval(true);
                setEditError("");
            } else {
                setEditError("Could not update the product. Please try again.");
            }
        } finally {
            setUpdating(false);
        }
    };

    const handleImageSelection = (event: ChangeEvent<HTMLInputElement>, slotIndex: number) => {
        const selectedImage = event.target.files?.[0];
        event.target.value = "";
        if (!selectedImage) return;

        if (!["image/jpeg", "image/png"].includes(selectedImage.type)) {
            setFormError("Product images must be JPG, JPEG, or PNG files.");
            return;
        }

        const previousPreview = productImagePreviewUrls.current[slotIndex];
        if (previousPreview) URL.revokeObjectURL(previousPreview);
        const preview = URL.createObjectURL(selectedImage);
        productImagePreviewUrls.current[slotIndex] = preview;
        setProductImages((current) => current.map((image, index) =>
            index === slotIndex ? selectedImage : image
        ));
        setProductImagePreviews((current) => current.map((image, index) =>
            index === slotIndex ? preview : image
        ));
        setFormError("");
    };

    const handleCreateProduct = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const price = Number(productForm.productPrice);
        const stockCount = Number(productForm.productLeftCount);

        if (!storeType) {
            setFormError("Could not verify your store category. Please refresh and try again.");
            return;
        }
        const expectedProductType = storeProductTypes[storeType];
        if (productForm.productType !== expectedProductType) {
            setFormError("Product type must match your store category.");
            return;
        }
        if (!productForm.productName.trim()) {
            setFormError("Enter a product name.");
            return;
        }
        if (!Number.isFinite(price) || price <= 0) {
            setFormError("Enter a price greater than zero.");
            return;
        }
        if (!Number.isInteger(stockCount) || stockCount < 0) {
            setFormError("Enter a whole number of items in stock.");
            return;
        }
        const selectedProductImages = productImages.filter((image): image is File => image !== null);
        if (selectedProductImages.length < 1 || selectedProductImages.length > 5) {
            setFormError("Choose between 1 and 5 product images.");
            return;
        }
        if (selectedProductImages.some((image) => !["image/jpeg", "image/png"].includes(image.type))) {
            setFormError("Product images must be JPG, JPEG, or PNG files.");
            return;
        }

        setCreating(true);
        setFormError("");
        try {
            const input: CreateStoreProductInput = {
                ...productForm,
                productType: expectedProductType,
                productName: productForm.productName.trim(),
                productPrice: price,
                productLeftCount: stockCount,
                productDesc: productForm.productDesc.trim() || undefined,
                productImages: selectedProductImages,
                couponId: productForm.couponId || null,
            };
            const createdProduct = await new ProductService().createStoreProduct(input);
            if (storeId) dispatch(addStoreProduct({ storeId, product: createdProduct }));
            dispatch(clearProductsQueryCache());
            dispatch(invalidateHomePageProductCaches());
            setLoadError(false);
            setCreateDialogOpen(false);
            setProductForm(createInitialProductForm(storeType ? storeProductTypes[storeType] : ""));
            setProductImages(createEmptyProductImageSlots());
            productImagePreviewUrls.current.forEach((url) => {
                if (url) URL.revokeObjectURL(url);
            });
            productImagePreviewUrls.current = Array(5).fill(null);
            setProductImagePreviews(Array(5).fill(null));
        } catch (error) {
            console.error("Could not create store product:", error);
            if (isWaitingForStoreApproval(error)) {
                setWaitingForApproval(true);
                setFormError("");
            } else {
                setFormError("Could not create the product. Please try again.");
            }
        } finally {
            setCreating(false);
        }
    };

    if (waitingForApproval) {
        return (
            <Box className="store-dashboard-section">
                <Typography role="status">{STORE_APPROVAL_MESSAGE}</Typography>
            </Box>
        );
    }

    return (
        <Box className="store-dashboard-section">
            <Box className="store-products-titlebar">
                <Button
                    variant="contained"
                    onClick={() => setCreateDialogOpen(true)}
                    disabled={!storeType}
                >
                    Add Product
                </Button>
            </Box>
            {storeTypeError && (
                <Typography color="error">
                    Could not load your store category. Please refresh and try again.
                </Typography>
            )}
            {loading ? (
                <Typography>Loading your products...</Typography>
            ) : loadError ? (
                <Typography color="error">Could not load your products. Please try again later.</Typography>
            ) : products.length === 0 ? (
                <Typography>You have not added any products yet.</Typography>
            ) : (
                <TableContainer className="store-products-table-container store-dashboard-table-container">
                    <Table className="store-products-table store-dashboard-table" aria-label="Store products">
                        <TableHead>
                            <TableRow>
                                <TableCell>Product image</TableCell>
                                <TableCell>Product name</TableCell>
                                <TableCell align="center">Product left amount</TableCell>
                                <TableCell align="center">Product price</TableCell>
                                <TableCell>Product description</TableCell>
                                <TableCell align="center">Product type</TableCell>
                                <TableCell align="center">Product status</TableCell>
                                <TableCell align="center">Edit product</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {products.map((product) => (
                                <TableRow key={product._id}>
                                    <TableCell>
                                        <ImageWithPlaceholder
                                            className="store-product-thumbnail"
                                            src={
                                                product.productImages[0]
                                                    ? `${serverApi}/${product.productImages[0]}`
                                                    : undefined
                                            }
                                            alt={product.productName}
                                        />
                                    </TableCell>
                                    <TableCell className="store-product-table-name" align="center">
                                        {product.productName}
                                    </TableCell>
                                    <TableCell align="center">
                                        {product.productLeftCount} {product.productUnit}
                                    </TableCell>
                                    <TableCell align="center">
                                        ${product.productPrice} / {getProductPriceUnitLabel(product.productUnit)}
                                    </TableCell>
                                    <TableCell className="store-product-table-description" align="center">
                                        <span
                                            className="store-product-description-text"
                                            title={product.productDesc?.trim() || "No description"}
                                        >
                                            {product.productDesc?.trim() || "No description"}
                                        </span>
                                    </TableCell>
                                    <TableCell align="center">
                                        <Chip
                                            className="store-product-type-chip"
                                            size="small"
                                            label={product.productType}
                                        />
                                    </TableCell>
                                    <TableCell align="center">
                                        <Chip
                                            className={`store-product-status store-product-status-${product.productStatus.toLowerCase()}`}
                                            size="small"
                                            label={
                                                product.productStatus === ProductStatus.ACTIVE ? "Active" :
                                                    product.productStatus === ProductStatus.SOLD_OUT ? "Sold out" : "Paused"
                                            }
                                        />
                                    </TableCell>
                                    <TableCell align="center">
                                        <Button
                                            className="store-product-edit"
                                            variant="outlined"
                                            onClick={() => handleEditProduct(product)}
                                        >
                                            Edit product
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            )}
            <Dialog
                className="store-product-dialog"
                open={createDialogOpen}
                onClose={() => !creating && setCreateDialogOpen(false)}
                fullWidth
                maxWidth="md"
            >
                <Box component="form" className="store-product-dialog-form" onSubmit={handleCreateProduct}>
                    <DialogTitle>Add a product</DialogTitle>
                    <DialogContent className="store-product-dialog-content">
                        <Grid container spacing={2} sx={{ pt: 1 }}>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    label="Product name"
                                    value={productForm.productName}
                                    onChange={(event) => updateFormField("productName", event.target.value)}
                                    required
                                    fullWidth
                                />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    label="Type"
                                    value={productForm.productType}
                                    helperText="Automatically set from your store category"
                                    disabled
                                    fullWidth
                                />
                            </Grid>
                            <Grid item xs={12} sm={4}>
                                <TextField
                                    label={`Price per ${getProductPriceUnitLabel(productForm.productUnit)}`}
                                    type="number"
                                    value={productForm.productPrice}
                                    onChange={(event) => updateFormField("productPrice", event.target.value)}
                                    inputProps={{ min: 0.01, step: 0.01 }}
                                    required
                                    fullWidth
                                />
                            </Grid>
                            <Grid item xs={12} sm={4}>
                                <TextField
                                    label="Stock quantity"
                                    type="number"
                                    value={productForm.productLeftCount}
                                    onChange={(event) => updateFormField("productLeftCount", event.target.value)}
                                    inputProps={{ min: 0, step: 1 }}
                                    required
                                    fullWidth
                                />
                            </Grid>
                            <Grid item xs={12} sm={4}>
                                <FormControl fullWidth>
                                    <InputLabel id="store-product-unit-label">Unit</InputLabel>
                                    <Select
                                        labelId="store-product-unit-label"
                                        label="Unit"
                                        value={productForm.productUnit}
                                        onChange={handleProductUnitChange}
                                    >
                                        {Object.values(ProductUnit).map((unit) => (
                                            <MenuItem key={unit} value={unit}>{unit}</MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                            </Grid>
                            <Grid item xs={12}>
                                <FormControl fullWidth>
                                    <InputLabel id="store-product-coupon-label">Coupon</InputLabel>
                                    <Select
                                        labelId="store-product-coupon-label"
                                        label="Coupon"
                                        value={productForm.couponId}
                                        onChange={(event) => updateFormField("couponId", String(event.target.value))}
                                    >
                                        <MenuItem value="">No coupon</MenuItem>
                                        {selectableCoupons.map((coupon) => (
                                            <MenuItem key={coupon._id} value={coupon._id}>
                                                {coupon.couponName} ({coupon.couponCode})
                                            </MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                            </Grid>
                            <Grid item xs={12}>
                                <TextField
                                    label="Description"
                                    value={productForm.productDesc}
                                    onChange={(event) => updateFormField("productDesc", event.target.value)}
                                    multiline
                                    minRows={3}
                                    fullWidth
                                />
                            </Grid>
                            <Grid item xs={12}>
                                <Typography variant="body2">
                                    Click an image slot to choose a JPG or PNG image.{" "}
                                    {productImages.filter((image) => image !== null).length} of 5 selected.
                                </Typography>
                                <Box className="store-product-image-previews" role="list" aria-label="Product image previews">
                                    {Array.from({ length: 5 }, (_, index) => (
                                        <Box
                                            component="label"
                                            className="store-product-image-preview"
                                            role="listitem"
                                            key={index}
                                        >
                                            <input
                                                hidden
                                                type="file"
                                                accept="image/jpeg,image/png"
                                                aria-label={`Choose product image ${index + 1}`}
                                                onChange={(event) => handleImageSelection(event, index)}
                                            />
                                            {productImagePreviews[index] ? (
                                                <img
                                                    src={productImagePreviews[index]}
                                                    alt={`Preview ${index + 1}`}
                                                />
                                            ) : (
                                                <span>Image {index + 1}</span>
                                            )}
                                        </Box>
                                    ))}
                                </Box>
                            </Grid>
                            {formError && (
                                <Grid item xs={12}>
                                    <Typography color="error" role="alert">{formError}</Typography>
                                </Grid>
                            )}
                            <Grid item xs={12}>
                                <Typography variant="caption">
                                    Product type is locked to your store category. New products start paused.
                                    Edit a product to activate it for customers.
                                </Typography>
                            </Grid>
                        </Grid>
                    </DialogContent>
                    <DialogActions className="store-product-dialog-actions">
                        <Button type="button" onClick={() => setCreateDialogOpen(false)} disabled={creating}>Cancel</Button>
                        <Button type="submit" variant="contained" disabled={creating}>
                            {creating ? "Adding..." : "Add Product"}
                        </Button>
                    </DialogActions>
                </Box>
            </Dialog>
            <Dialog
                className="store-product-dialog"
                open={Boolean(editingProduct)}
                onClose={() => {
                    if (!updating) {
                        setEditingProduct(null);
                        setEditForm(null);
                    }
                }}
                fullWidth
                maxWidth="md"
            >
                {editForm && (
                    <Box component="form" className="store-product-dialog-form" onSubmit={handleUpdateProduct}>
                        <DialogTitle>Edit product</DialogTitle>
                        <DialogContent className="store-product-dialog-content">
                            <Grid container spacing={2} sx={{ pt: 1 }}>
                                <Grid item xs={12} sm={6}>
                                    <TextField
                                        label="Product name"
                                        value={editForm.productName}
                                        onChange={(event) => setEditForm({ ...editForm, productName: event.target.value })}
                                        required
                                        fullWidth
                                    />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <FormControl fullWidth>
                                        <InputLabel id="edit-store-product-status-label">Status</InputLabel>
                                        <Select
                                            labelId="edit-store-product-status-label"
                                            label="Status"
                                            value={editForm.productStatus}
                                            onChange={handleEditStatusChange}
                                        >
                                            {Object.values(ProductStatus).map((status) => (
                                                <MenuItem key={status} value={status}>{status}</MenuItem>
                                            ))}
                                        </Select>
                                    </FormControl>
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <TextField
                                        label={`Price per ${getProductPriceUnitLabel(editingProduct?.productUnit)}`}
                                        type="number"
                                        value={editForm.productPrice}
                                        onChange={(event) => setEditForm({ ...editForm, productPrice: event.target.value })}
                                        inputProps={{ min: 0.01, step: 0.01 }}
                                        required
                                        fullWidth
                                    />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <TextField
                                        label="Stock quantity"
                                        type="number"
                                        value={editForm.productLeftCount}
                                        onChange={(event) => setEditForm({ ...editForm, productLeftCount: event.target.value })}
                                        inputProps={{ min: 0, step: 1 }}
                                        required
                                        fullWidth
                                    />
                                </Grid>
                                <Grid item xs={12}>
                                    <FormControl fullWidth>
                                        <InputLabel id="edit-store-product-coupon-label">Coupon</InputLabel>
                                        <Select
                                            labelId="edit-store-product-coupon-label"
                                            label="Coupon"
                                            value={editForm.couponId}
                                            onChange={(event) => setEditForm({ ...editForm, couponId: String(event.target.value) })}
                                        >
                                            <MenuItem value="">No coupon</MenuItem>
                                            {selectableCoupons.map((coupon) => (
                                                <MenuItem key={coupon._id} value={coupon._id}>
                                                    {coupon.couponName} ({coupon.couponCode})
                                                </MenuItem>
                                            ))}
                                        </Select>
                                    </FormControl>
                                </Grid>
                                <Grid item xs={12}>
                                    <TextField
                                        label="Description"
                                        value={editForm.productDesc}
                                        onChange={(event) => setEditForm({ ...editForm, productDesc: event.target.value })}
                                        multiline
                                        minRows={3}
                                        fullWidth
                                    />
                                </Grid>
                                {editError && (
                                    <Grid item xs={12}>
                                        <Typography color="error" role="alert">{editError}</Typography>
                                    </Grid>
                                )}
                            </Grid>
                        </DialogContent>
                        <DialogActions className="store-product-dialog-actions">
                            <Button
                                type="button"
                                onClick={() => {
                                    setEditingProduct(null);
                                    setEditForm(null);
                                }}
                                disabled={updating}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" variant="contained" disabled={updating}>
                                {updating ? "Saving..." : "Save changes"}
                            </Button>
                        </DialogActions>
                    </Box>
                )}
            </Dialog>
        </Box>
    );
}
