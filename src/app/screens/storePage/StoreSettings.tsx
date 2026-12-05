import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import { Box, Button } from "@mui/material";
import CloudDownloadIcon from "@mui/icons-material/CloudDownload";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import { useGlobals } from "../../hooks/useGlobals";
import { StoreProfileUpdateInput } from "../../../lib/types/member";
import MemberService from "../../services/Member.Service";
import { sweetErrorHandling, sweetTopSmallSuccessAlert } from "../../../lib/sweetAlert";
import { Messages, serverApi } from "../../../lib/config";

export default function StoreSettings() {
    const { authMember, setAuthMember } = useGlobals();
    const [profile, setProfile] = useState<StoreProfileUpdateInput>({
        storeName: authMember?.memberName ?? "",
        storePhone: authMember?.memberPhone ?? "",
        storeAddress: authMember?.memberAddress ?? "",
        storeDesc: authMember?.memberDesc ?? "",
    });
    const [imagePreview, setImagePreview] = useState(
        authMember?.memberImage ? `${serverApi}/${authMember.memberImage}` : "",
    );
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        return () => {
            if (imagePreview.startsWith("blob:")) URL.revokeObjectURL(imagePreview);
        };
    }, [imagePreview]);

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
            setImagePreview(
                updatedStore.memberImage ? `${serverApi}/${updatedStore.memberImage}` : "",
            );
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
        if (!file) return;

        if (!["image/jpeg", "image/png"].includes(file.type)) {
            sweetErrorHandling(Messages.error5).then();
            event.target.value = "";
            return;
        }

        updateField("storeImage", file);
        setImagePreview(URL.createObjectURL(file));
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
