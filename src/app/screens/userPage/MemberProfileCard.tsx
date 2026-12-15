import { Box } from "@mui/material";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import FacebookIcon from "@mui/icons-material/Facebook";
import InstagramIcon from "@mui/icons-material/Instagram";
import TelegramIcon from "@mui/icons-material/Telegram";
import YouTubeIcon from "@mui/icons-material/YouTube";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";
import { useGlobals } from "../../hooks/useGlobals";
import { profileImageUrl } from "../../../lib/config";
import { MemberType } from "../../../lib/enums/member.enum";

export default function MemberProfileCard() {
    const { authMember } = useGlobals();

    return (
        <Box className="order-info-box">
            <Box display="flex" flexDirection="column" alignItems="center">
                <div className="order-user-img">
                    {authMember?.memberImage ? (
                        <img
                            src={profileImageUrl(authMember.memberImage)}
                            className="order-user-avatar"
                            alt={authMember.memberName ?? "Account"}
                        />
                    ) : (
                        <AccountCircleIcon className="order-user-avatar order-user-avatar-placeholder" />
                    )}
                    <div className="order-user-icon-box">
                        {authMember?.memberType === MemberType.SHOP ? (
                            <StorefrontOutlinedIcon className="order-user-prof-img" />
                        ) : (
                            <PersonOutlineIcon className="order-user-prof-img" />
                        )}
                    </div>
                </div>
                <span className="order-user-name">{authMember?.memberName}</span>
                <span className="order-user-prof">{authMember?.memberType}</span>
                <span className="order-user-prof">{authMember?.memberAddress || "no Address"}</span>
            </Box>
            <Box className="user-media-box">
                <FacebookIcon />
                <InstagramIcon />
                <TelegramIcon />
                <YouTubeIcon />
            </Box>
            <p className="user-desc">{authMember?.memberDesc || "no Description"}</p>
        </Box>
    );
}
