import { serverApi } from "../config";

export const getCouponImageUrl = (image: string): string => {
    const imagePath = image.trim().replace(/\\/g, "/");
    if (/^(https?:)?\/\//i.test(imagePath) || imagePath.startsWith("data:")) {
        return imagePath;
    }

    const uploadsIndex = imagePath.lastIndexOf("/uploads/");
    const relativePath = uploadsIndex >= 0
        ? imagePath.slice(uploadsIndex + 1)
        : imagePath.replace(/^\/+/, "");
    const uploadPath = relativePath.startsWith("uploads/")
        ? relativePath
        : `uploads/${relativePath}`;
    const encodedPath = uploadPath.split("/").map(encodeURIComponent).join("/");
    return `${serverApi.replace(/\/+$/, "")}/${encodedPath}`;
};
