import { CSSProperties, useState } from "react";
import ImageNotSupportedOutlinedIcon from "@mui/icons-material/ImageNotSupportedOutlined";

interface ImageWithPlaceholderProps {
    src?: string;
    alt: string;
    className?: string;
    style?: CSSProperties;
}

export default function ImageWithPlaceholder({
    src,
    alt,
    className,
    style,
}: ImageWithPlaceholderProps) {
    const [failedSource, setFailedSource] = useState<string | null>(null);

    if (!src || failedSource === src) {
        return (
            <span className={`image-placeholder ${className ?? ""}`} style={style} role="img" aria-label={alt}>
                <ImageNotSupportedOutlinedIcon aria-hidden="true" />
            </span>
        );
    }

    return <img src={src} className={className} style={style} alt={alt} onError={() => setFailedSource(src)} />;
}
