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
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    Typography,
} from "@mui/material";
import { CouponDiscountType, CouponStatus } from "../../../lib/enums/coupon.enum";
import { Coupon, CouponInput, CouponUpdateInput } from "../../../lib/types/coupon";
import { getCouponImageUrl } from "../../../lib/utils/coupon";
import { useGlobals } from "../../hooks/useGlobals";
import CouponService from "../../services/Coupon.Service";
import { AppDispatch, RootState } from "../../store";
import {
    addStoreCoupon,
    setStoreCoupons,
    updateStoreCoupon,
} from "./slice";
import { upsertPublicCoupon } from "../couponPage/slice";
import { selectStoreCoupons, selectStoreCouponsLoaded } from "./selector";

interface CouponFormState {
    couponName: string;
    couponDesc: string;
    couponCode: string;
    discountType: CouponDiscountType;
    discountValue: string;
    minimumOrderAmount: string;
    startDate: string;
    expiryDate: string;
    usageLimit: string;
    couponStatus: CouponStatus;
}

const createEmptyCouponImageSlots = (): (File | null)[] => Array(5).fill(null);

const toCouponDateInput = (value: string): string => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    const year = date.getUTCFullYear();
    const month = String(date.getUTCMonth() + 1).padStart(2, "0");
    const day = String(date.getUTCDate()).padStart(2, "0");
    return `${year}/${month}/${day}`;
};

const formatCouponDateInput = (value: string): string => {
    const digits = value.replace(/\D/g, "").slice(0, 8);
    if (digits.length <= 4) return digits;
    if (digits.length <= 6) return `${digits.slice(0, 4)}/${digits.slice(4)}`;
    return `${digits.slice(0, 4)}/${digits.slice(4, 6)}/${digits.slice(6)}`;
};

const isValidCouponDate = (value: string): boolean => {
    if (!/^\d{4}\/\d{2}\/\d{2}$/.test(value)) return false;
    const [year, month, day] = value.split("/").map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    return date.getUTCFullYear() === year &&
        date.getUTCMonth() === month - 1 &&
        date.getUTCDate() === day;
};

const createInitialCouponForm = (coupon?: Coupon): CouponFormState => ({
    couponName: coupon?.couponName ?? "",
    couponDesc: coupon?.couponDesc ?? "",
    couponCode: coupon?.couponCode ?? "",
    discountType: coupon?.discountType ?? CouponDiscountType.FIXED,
    discountValue: coupon ? String(coupon.discountValue) : "",
    minimumOrderAmount: coupon ? String(coupon.minimumOrderAmount) : "0",
    startDate: coupon ? toCouponDateInput(coupon.startDate) : "",
    expiryDate: coupon ? toCouponDateInput(coupon.expiryDate) : "",
    usageLimit: coupon ? String(coupon.usageLimit) : "",
    couponStatus: coupon?.couponStatus ?? CouponStatus.ACTIVE,
});

const isWaitingForStoreApproval = (error: unknown): boolean => {
    if (!axios.isAxiosError(error) || error.response?.status !== 403) return false;

    const responseData: unknown = error.response.data;
    return typeof responseData === "object" &&
        responseData !== null &&
        "message" in responseData &&
        responseData.message === "Your store is waiting for approval.";
};

const formatDate = (value: string): string => toCouponDateInput(value) || "Invalid date";

const isCouponDiscountType = (value: string): value is CouponDiscountType =>
    Object.values(CouponDiscountType).some((type) => type === value);

const isCouponStatus = (value: string): value is CouponStatus =>
    Object.values(CouponStatus).some((status) => status === value);

const formatDiscount = (coupon: Coupon): string => {
    if (coupon.discountType === CouponDiscountType.FREE_SHIPPING) return "Free shipping";
    if (coupon.discountType === CouponDiscountType.PERCENTAGE) return `${coupon.discountValue}% off`;
    return `$${coupon.discountValue.toFixed(2)} off`;
};

export default function StoreCoupons() {
    const { authMember } = useGlobals();
    const storeId = authMember?._id;
    const dispatch = useDispatch<AppDispatch>();
    const coupons = useSelector((state: RootState) =>
        storeId ? selectStoreCoupons(state, storeId) : []
    );
    const couponsLoaded = useSelector((state: RootState) =>
        storeId ? selectStoreCouponsLoaded(state, storeId) : false
    );
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState(false);
    const [waitingForApproval, setWaitingForApproval] = useState(false);
    const [createDialogOpen, setCreateDialogOpen] = useState(false);
    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [creating, setCreating] = useState(false);
    const [updating, setUpdating] = useState(false);
    const [formError, setFormError] = useState("");
    const [form, setForm] = useState<CouponFormState>(() => createInitialCouponForm());
    const [selectedImages, setSelectedImages] = useState<(File | null)[]>(createEmptyCouponImageSlots);
    const [imagePreviews, setImagePreviews] = useState<(string | null)[]>(() => Array(5).fill(null));
    const imagePreviewUrls = useRef<(string | null)[]>(Array(5).fill(null));
    const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);

    useEffect(() => () => {
        imagePreviewUrls.current.forEach((url) => {
            if (url) URL.revokeObjectURL(url);
        });
    }, []);

    useEffect(() => {
        if (!storeId) {
            setLoading(false);
            return;
        }
        if (couponsLoaded) {
            setLoading(false);
            return;
        }

        let isMounted = true;
        new CouponService()
            .getStoreCoupons()
            .then((data) => {
                if (!isMounted) return;
                dispatch(setStoreCoupons({ storeId, coupons: data }));
                setLoadError(false);
                setWaitingForApproval(false);
            })
            .catch((error) => {
                console.error("Could not load store coupons:", error);
                if (!isMounted) return;
                if (isWaitingForStoreApproval(error)) setWaitingForApproval(true);
                else setLoadError(true);
            })
            .finally(() => {
                if (isMounted) setLoading(false);
            });

        return () => {
            isMounted = false;
        };
    }, [couponsLoaded, dispatch, storeId]);

    const updateFormField = <K extends keyof CouponFormState>(
        field: K,
        value: CouponFormState[K]
    ) => {
        setForm((current) => ({ ...current, [field]: value }));
    };

    const resetImages = () => {
        imagePreviewUrls.current.forEach((url) => {
            if (url) URL.revokeObjectURL(url);
        });
        imagePreviewUrls.current = Array(5).fill(null);
        setSelectedImages(createEmptyCouponImageSlots());
        setImagePreviews(Array(5).fill(null));
    };

    const openCreateDialog = () => {
        setEditingCoupon(null);
        setForm(createInitialCouponForm());
        setFormError("");
        resetImages();
        setCreateDialogOpen(true);
    };

    const handleImageSelection = (event: ChangeEvent<HTMLInputElement>, slotIndex: number) => {
        const selectedImage = event.target.files?.[0];
        event.target.value = "";
        if (!selectedImage) return;
        if (!["image/jpeg", "image/png"].includes(selectedImage.type)) {
            setFormError("Coupon images must be JPG or PNG files.");
            return;
        }

        const previousPreview = imagePreviewUrls.current[slotIndex];
        if (previousPreview) URL.revokeObjectURL(previousPreview);
        const preview = URL.createObjectURL(selectedImage);
        imagePreviewUrls.current = imagePreviewUrls.current.map((url, index) =>
            index === slotIndex ? preview : url
        );
        setSelectedImages((current) => current.map((image, index) =>
            index === slotIndex ? selectedImage : image
        ));
        setImagePreviews((current) => current.map((image, index) =>
            index === slotIndex ? preview : image
        ));
        setFormError("");
    };

    const getInput = (): CouponInput | null => {
        const discountValue = form.discountType === CouponDiscountType.FREE_SHIPPING
            ? 0
            : Number(form.discountValue);
        const minimumOrderAmount = Number(form.minimumOrderAmount);
        const usageLimit = Number(form.usageLimit);

        if (!editingCoupon && selectedImages.filter((image) => image !== null).length !== 5) {
            setFormError("Select exactly 5 coupon images.");
            return null;
        }

        if (!form.couponName.trim()) {
            setFormError("Enter a coupon name.");
            return null;
        }
        if (!form.couponCode.trim()) {
            setFormError("Enter a coupon code.");
            return null;
        }
        if (/\s/.test(form.couponCode.trim())) {
            setFormError("Coupon codes cannot contain spaces.");
            return null;
        }
        if (
            form.discountType !== CouponDiscountType.FREE_SHIPPING &&
            (!Number.isFinite(discountValue) || discountValue <= 0)
        ) {
            setFormError("Enter a discount greater than zero.");
            return null;
        }
        if (
            form.discountType === CouponDiscountType.PERCENTAGE &&
            discountValue > 100
        ) {
            setFormError("A percentage discount cannot exceed 100%.");
            return null;
        }
        if (!Number.isFinite(minimumOrderAmount) || minimumOrderAmount < 0) {
            setFormError("Enter a minimum order amount of zero or more.");
            return null;
        }
        if (!isValidCouponDate(form.startDate) || !isValidCouponDate(form.expiryDate)) {
            setFormError("Enter start and expiry dates as YYYY/MM/DD.");
            return null;
        }
        if (form.expiryDate <= form.startDate) {
            setFormError("The expiry date must be after the start date.");
            return null;
        }
        if (!Number.isInteger(usageLimit) || usageLimit < 1) {
            setFormError("Enter a whole-number usage limit of at least 1.");
            return null;
        }

        return {
            couponName: form.couponName.trim(),
            couponDesc: form.couponDesc.trim(),
            couponCode: form.couponCode.trim().toUpperCase(),
            discountType: form.discountType,
            discountValue,
            minimumOrderAmount,
            startDate: form.startDate.replace(/\//g, "-"),
            expiryDate: form.expiryDate.replace(/\//g, "-"),
            usageLimit,
            couponImage: selectedImages.filter((image): image is File => image !== null),
        };
    };

    const handleCreateCoupon = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const input = getInput();
        if (!input) return;

        setCreating(true);
        setFormError("");
        try {
            const coupon = await new CouponService().createStoreCoupon(input);
            if (storeId) dispatch(addStoreCoupon({ storeId, coupon }));
            dispatch(upsertPublicCoupon(coupon));
            setLoadError(false);
            setCreateDialogOpen(false);
            resetImages();
        } catch (error) {
            console.error("Could not create store coupon:", error);
            if (isWaitingForStoreApproval(error)) {
                setWaitingForApproval(true);
                setFormError("");
            } else {
                setFormError("Could not create the coupon. Check the details and try again.");
            }
        } finally {
            setCreating(false);
        }
    };

    const openEditDialog = (coupon: Coupon) => {
        setEditingCoupon(coupon);
        setForm(createInitialCouponForm(coupon));
        setFormError("");
        resetImages();
        setEditDialogOpen(true);
    };

    const handleStatusChange = (event: SelectChangeEvent<CouponStatus>) => {
        const status = event.target.value;
        if (!isCouponStatus(status)) {
            setFormError("Select a valid coupon status.");
            return;
        }
        updateFormField("couponStatus", status);
    };

    const handleDiscountTypeChange = (event: SelectChangeEvent<CouponDiscountType>) => {
        const type = event.target.value;
        if (!isCouponDiscountType(type)) {
            setFormError("Select a valid coupon discount type.");
            return;
        }
        updateFormField("discountType", type);
        if (type === CouponDiscountType.FREE_SHIPPING) {
            updateFormField("discountValue", "0");
        } else if (form.discountType === CouponDiscountType.FREE_SHIPPING) {
            updateFormField("discountValue", "");
        }
    };

    const handleUpdateCoupon = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!editingCoupon) return;
        const input = getInput();
        if (!input) return;

        const updateInput: CouponUpdateInput = {
            ...input,
            ...(form.couponStatus === CouponStatus.INACTIVE && {
                couponStatus: CouponStatus.INACTIVE,
            }),
        };
        setUpdating(true);
        setFormError("");
        try {
            const coupon = await new CouponService().updateStoreCoupon(editingCoupon._id, updateInput);
            if (storeId) dispatch(updateStoreCoupon({ storeId, coupon }));
            dispatch(upsertPublicCoupon(coupon));
            setEditDialogOpen(false);
            setEditingCoupon(null);
            resetImages();
        } catch (error) {
            console.error("Could not update store coupon:", error);
            if (isWaitingForStoreApproval(error)) {
                setWaitingForApproval(true);
                setFormError("");
            } else {
                setFormError("Could not update the coupon. Check the details and try again.");
            }
        } finally {
            setUpdating(false);
        }
    };

    if (waitingForApproval) {
        return (
            <Box className="store-dashboard-section">
                <Typography role="status">
                    We have received your request. Please wait until your store is approved.
                </Typography>
            </Box>
        );
    }

    const dialogForm = (
        <Grid container spacing={2} sx={{ pt: 1 }}>
            <Grid item xs={12} sm={6}>
                <TextField
                    label="Coupon name"
                    value={form.couponName}
                    onChange={(event) => updateFormField("couponName", event.target.value)}
                    required
                    fullWidth
                />
            </Grid>
            <Grid item xs={12} sm={6}>
                <TextField
                    label="Coupon code"
                    value={form.couponCode}
                    onChange={(event) => updateFormField("couponCode", event.target.value.toUpperCase())}
                    inputProps={{ maxLength: 32 }}
                    required
                    fullWidth
                />
            </Grid>
            <Grid item xs={12}>
                <TextField
                    label="Description"
                    value={form.couponDesc}
                    onChange={(event) => updateFormField("couponDesc", event.target.value)}
                    multiline
                    minRows={3}
                    fullWidth
                />
            </Grid>
            <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                    <InputLabel id="coupon-discount-type-label">Discount type</InputLabel>
                    <Select
                        labelId="coupon-discount-type-label"
                        label="Discount type"
                        value={form.discountType}
                        onChange={handleDiscountTypeChange}
                    >
                        <MenuItem value={CouponDiscountType.FIXED}>Fixed amount</MenuItem>
                        <MenuItem value={CouponDiscountType.PERCENTAGE}>Percentage</MenuItem>
                        <MenuItem value={CouponDiscountType.FREE_SHIPPING}>Free shipping</MenuItem>
                    </Select>
                </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
                <TextField
                    label={form.discountType === CouponDiscountType.PERCENTAGE ? "Discount (%)" : "Discount value"}
                    type="number"
                    value={form.discountValue}
                    onChange={(event) => updateFormField("discountValue", event.target.value)}
                    inputProps={{
                        min: 0,
                        max: form.discountType === CouponDiscountType.PERCENTAGE ? 100 : undefined,
                        step: 0.01,
                    }}
                    disabled={form.discountType === CouponDiscountType.FREE_SHIPPING}
                    required={form.discountType !== CouponDiscountType.FREE_SHIPPING}
                    fullWidth
                />
            </Grid>
            <Grid item xs={12} sm={6}>
                <TextField
                    label="Minimum order amount"
                    type="number"
                    value={form.minimumOrderAmount}
                    onChange={(event) => updateFormField("minimumOrderAmount", event.target.value)}
                    inputProps={{ min: 0, step: 0.01 }}
                    required
                    fullWidth
                />
            </Grid>
            <Grid item xs={12} sm={6}>
                <TextField
                    label="Usage limit"
                    type="number"
                    value={form.usageLimit}
                    onChange={(event) => updateFormField("usageLimit", event.target.value)}
                    inputProps={{ min: 1, step: 1 }}
                    required
                    fullWidth
                />
            </Grid>
            <Grid item xs={12} sm={6}>
                <TextField
                    label="Start date"
                    placeholder="YYYY/MM/DD"
                    value={form.startDate}
                    onChange={(event) => updateFormField("startDate", formatCouponDateInput(event.target.value))}
                    inputProps={{ inputMode: "numeric", maxLength: 10 }}
                    required
                    fullWidth
                />
            </Grid>
            <Grid item xs={12} sm={6}>
                <TextField
                    label="Expiry date"
                    placeholder="YYYY/MM/DD"
                    value={form.expiryDate}
                    onChange={(event) => updateFormField("expiryDate", formatCouponDateInput(event.target.value))}
                    inputProps={{ inputMode: "numeric", maxLength: 10 }}
                    required
                    fullWidth
                />
            </Grid>
            {editDialogOpen && (
                <Grid item xs={12}>
                    <FormControl fullWidth>
                        <InputLabel id="coupon-status-label">Status</InputLabel>
                        <Select
                            labelId="coupon-status-label"
                            label="Status"
                            value={form.couponStatus}
                            onChange={handleStatusChange}
                        >
                            {Object.values(CouponStatus).map((status) => (
                                <MenuItem key={status} value={status}>{status}</MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                </Grid>
            )}
            <Grid item xs={12}>
                <Typography variant="body2">
                    Click an empty slot to add a JPG or PNG image. Existing images are kept (up to 5 total).
                </Typography>
                <Typography variant="caption" display="block">
                    {selectedImages.filter((image) => image !== null).length} of 5 selected.
                </Typography>
                {editingCoupon?.couponImage.length ? (
                    <Typography variant="caption" display="block">
                        {editingCoupon.couponImage.length} current image(s)
                    </Typography>
                ) : null}
                <Box
                    className="store-product-image-previews"
                    role="list"
                    aria-label="Coupon image previews"
                >
                    {Array.from({ length: 5 }, (_, index) => {
                        const existingImage = editingCoupon?.couponImage[index];
                        const preview = imagePreviews[index];

                        if (editingCoupon && existingImage && !preview) {
                            return (
                                <Box
                                    className="store-product-image-preview"
                                    role="listitem"
                                    key={index}
                                >
                                    <img
                                        src={getCouponImageUrl(existingImage)}
                                        alt={`Current coupon ${index + 1}`}
                                    />
                                </Box>
                            );
                        }

                        return (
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
                                    aria-label={`Choose coupon image ${index + 1}`}
                                    onChange={(event) => handleImageSelection(event, index)}
                                />
                                {preview ? (
                                    <img src={preview} alt={`Coupon preview ${index + 1}`} />
                                ) : (
                                    <span>Image {index + 1}</span>
                                )}
                            </Box>
                        );
                    })}
                </Box>
            </Grid>
            {formError && (
                <Grid item xs={12}>
                    <Typography color="error" role="alert">{formError}</Typography>
                </Grid>
            )}
        </Grid>
    );

    return (
        <Box className="store-dashboard-section">
            <Box className="store-coupons-titlebar">
                <Button variant="contained" onClick={openCreateDialog}>Create coupon</Button>
            </Box>
            {loading ? (
                <Typography>Loading your coupons...</Typography>
            ) : loadError ? (
                <Typography color="error">Could not load your coupons. Please try again later.</Typography>
            ) : coupons.length === 0 ? (
                <Typography>You have not created any coupons yet.</Typography>
            ) : (
                <TableContainer className="store-dashboard-table-container">
                    <Table className="store-coupons-table store-dashboard-table" aria-label="Store coupons">
                        <TableHead>
                            <TableRow>
                                <TableCell>Coupon</TableCell>
                                <TableCell>Description</TableCell>
                                <TableCell align="center">Code</TableCell>
                                <TableCell align="center">Discount</TableCell>
                                <TableCell align="center">Usage</TableCell>
                                <TableCell align="center">Expiry</TableCell>
                                <TableCell align="center">Status</TableCell>
                                <TableCell align="center">Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {coupons.map((coupon) => (
                                <TableRow key={coupon._id}>
                                    <TableCell className="store-coupon-name">{coupon.couponName}</TableCell>
                                    <TableCell>
                                        <Box
                                            className="store-coupon-description-text"
                                            title={coupon.couponDesc ?? ""}
                                        >
                                            {coupon.couponDesc?.trim() || "—"}
                                        </Box>
                                    </TableCell>
                                    <TableCell align="center">
                                        <code className="store-coupon-code">{coupon.couponCode}</code>
                                    </TableCell>
                                    <TableCell align="center">{formatDiscount(coupon)}</TableCell>
                                    <TableCell align="center">
                                        {coupon.usageCount ?? 0} / {coupon.usageLimit}
                                    </TableCell>
                                    <TableCell align="center">{formatDate(coupon.expiryDate)}</TableCell>
                                    <TableCell align="center">
                                        <Chip
                                            className={`store-coupon-status store-coupon-status-${coupon.couponStatus.toLowerCase()}`}
                                            size="small"
                                            label={coupon.couponStatus}
                                        />
                                    </TableCell>
                                    <TableCell align="center">
                                        <Button
                                            className="store-coupon-action"
                                            variant="outlined"
                                            disabled={coupon.couponStatus === CouponStatus.INACTIVE}
                                            onClick={() => openEditDialog(coupon)}
                                        >
                                            {coupon.couponStatus === CouponStatus.INACTIVE ? "Inactive" : "Edit coupon"}
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            )}

            <Dialog
                className="store-coupon-dialog"
                open={createDialogOpen || editDialogOpen}
                onClose={() => {
                    if (!creating && !updating) {
                        setCreateDialogOpen(false);
                        setEditDialogOpen(false);
                        setEditingCoupon(null);
                        resetImages();
                    }
                }}
                fullWidth
                maxWidth="md"
            >
                <Box
                    component="form"
                    onSubmit={editDialogOpen ? handleUpdateCoupon : handleCreateCoupon}
                >
                    <DialogTitle>{editDialogOpen ? "Edit coupon" : "Create a coupon"}</DialogTitle>
                    <DialogContent className="store-coupon-dialog-content">
                        {dialogForm}
                    </DialogContent>
                    <DialogActions className="store-coupon-dialog-actions">
                        <Button
                            type="button"
                            onClick={() => {
                                setCreateDialogOpen(false);
                                setEditDialogOpen(false);
                                setEditingCoupon(null);
                                resetImages();
                            }}
                            disabled={creating || updating}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            variant="contained"
                            disabled={creating || updating}
                        >
                            {creating ? "Creating..." : updating ? "Saving..." : editDialogOpen ? "Save changes" : "Create coupon"}
                        </Button>
                    </DialogActions>
                </Box>
            </Dialog>

        </Box>
    );
}
