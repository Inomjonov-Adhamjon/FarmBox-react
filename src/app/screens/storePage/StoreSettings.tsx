import { ChangeEvent, FormEvent, useRef, useState } from "react";
import { Box, Button } from "@mui/material";
import CloudDownloadIcon from "@mui/icons-material/CloudDownload";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import { useGlobals } from "../../hooks/useGlobals";
import { StoreProfileUpdateInput } from "../../../lib/types/member";
import MemberService from "../../services/Member.Service";
import { sweetErrorHandling, sweetTopSmallSuccessAlert } from "../../../lib/sweetAlert";
import { Messages, profileImageUrl } from "../../../lib/config";
import { useDispatch } from "react-redux";
import { AppDispatch } from "../../store";
import { invalidateHomePageStoreCache } from "../homePage/slice";
import { invalidateStoresCache } from "../storesPage/slice";

export default function StoreSettings() {
    const { authMember, setAuthMember } = useGlobals();
    const dispatch = useDispatch<AppDispatch>();
    const [profile, setProfile] = useState<StoreProfileUpdateInput>({
        storeName: authMember?.memberName ?? "",
        storePhone: authMember?.memberPhone ?? "",
        storeAddress: authMember?.memberAddress ?? "",
        storeDesc: authMember?.memberDesc ?? "",
    });
    const [imagePreview, setImagePreview] = useState(
        profileImageUrl(authMember?.memberImage),
    );
    const selectedImagePreview = useRef<string | null>(null);
    const [saving, setSaving] = useState(false);

    const updateField = (field: keyof StoreProfileUpdateInput, value: string | File) => {
        setProfile((current) => ({ ...current, [field]: value }));
    };

    const submitProfile = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!authMember) return;

        setSaving(true);
        try {
            const updatedStore = await new MemberService().updateStoreProfile(profile);
            setAuthMember(updatedStore);
            dispatch(invalidateHomePageStoreCache());
            dispatch(invalidateStoresCache());
            setProfile({
                storeName: updatedStore.memberName ?? "",
                storePhone: updatedStore.memberPhone ?? "",
                storeAddress: updatedStore.memberAddress ?? "",
                storeDesc: updatedStore.memberDesc ?? "",
            });
            setImagePreview(profileImageUrl(updatedStore.memberImage));
            if (selectedImagePreview.current) URL.revokeObjectURL(selectedImagePreview.current);
            selectedImagePreview.current = null;
            await sweetTopSmallSuccessAlert("Store profile updated", 700);
        } catch (error) {
            console.error("Could not update store profile:", error);
            sweetErrorHandling(error).then();
        } finally {
            setSaving(false);
        }
    };

    const handleStoreImage = (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        event.target.value = "";
        if (!file) return;

        if (!["image/jpeg", "image/png"].includes(file.type)) {
            sweetErrorHandling(Messages.error5).then();
            event.target.value = "";
            return;
        }

        updateField("storeImage", file);
        if (selectedImagePreview.current) URL.revokeObjectURL(selectedImagePreview.current);
        selectedImagePreview.current = URL.createObjectURL(file);
        setImagePreview(selectedImagePreview.current);
    };

    return (
        <Box component="form" className="settings store-profile-form" onSubmit={submitProfile}>
            <Box className="member-media-frame">
                {imagePreview ? (
                    <img src={imagePreview} className="mb-image" alt="Store profile" />
                ) : (
                    <AccountCircleIcon className="mb-image mb-image-placeholder" aria-hidden="true" />
                )}
                <div className="media-change-box">
                    <span>Upload image</span>
                    <p>JPG and PNG formats only</p>
                    <div className="up-del-box">
                        <Button component="label" aria-label="Upload store image">
                            <CloudDownloadIcon />
                            <input
                                hidden
                                type="file"
                                accept="image/jpeg,image/png"
                                onChange={handleStoreImage}
                            />
                        </Button>
                    </div>
                </div>
            </Box>

            <Box className="input-frame">
                <div className="long-input">
                    <label className="spec-label" htmlFor="store-name">Store name</label>
                    <input
                        id="store-name"
                        className="spec-input"
                        type="text"
                        required
                        value={profile.storeName ?? ""}
                        onChange={(event) => updateField("storeName", event.target.value)}
                    />
                </div>
            </Box>

            <Box className="input-frame">
                <div className="short-input">
                    <label className="spec-label" htmlFor="store-phone">Phone</label>
                    <input
                        id="store-phone"
                        className="spec-input"
                        type="text"
                        required
                        value={profile.storePhone ?? ""}
                        onChange={(event) => updateField("storePhone", event.target.value)}
                    />
                </div>
                <div className="short-input">
                    <label className="spec-label" htmlFor="store-address">Address</label>
                    <input
                        id="store-address"
                        className="spec-input"
                        type="text"
                        value={profile.storeAddress ?? ""}
                        onChange={(event) => updateField("storeAddress", event.target.value)}
                    />
                </div>
            </Box>

            <Box className="input-frame">
                <div className="long-input">
                    <label className="spec-label" htmlFor="store-description">Description</label>
                    <textarea
                        id="store-description"
                        className="spec-textarea"
                        value={profile.storeDesc ?? ""}
                        onChange={(event) => updateField("storeDesc", event.target.value)}
                    />
                </div>
            </Box>

            <Box className="save-box">
                <Button type="submit" variant="contained" disabled={saving}>
                    {saving ? "Saving..." : "Save"}
                </Button>
            </Box>
        </Box>
    );
}
