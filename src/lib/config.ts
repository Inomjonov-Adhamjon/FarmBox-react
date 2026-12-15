export const serverApi: string = `${process.env.REACT_APP_API_URL}`

export const profileImageUrl = (image?: string): string => {
    if (!image) return "";
    if (/^(https?:\/\/|blob:|data:)/i.test(image)) return image;
    let normalizedPath = image
        .replace(/\\/g, "/")
        .replace(/^\.\//, "")
        .replace(/^\/+/, "");
    const uploadsIndex = normalizedPath.lastIndexOf("uploads/");
    if (uploadsIndex >= 0) normalizedPath = normalizedPath.slice(uploadsIndex);
    try {
        return new URL(`/${normalizedPath}`, `${serverApi.replace(/\/+$/, "")}/`).toString();
    } catch {
        return `${serverApi.replace(/\/+$/, "")}/${normalizedPath}`;
    }
};

export const Messages = {
    error1: "Something Went Wrong",
    error2: "Please login first",
    error3: "Please fulfill all the inputs",
    error4: "Message is emppty",
    error5: "Only images with jpeg, jpg adn png format allowed",

}
