import { Logout } from "@mui/icons-material";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import { Button as JoyButton } from "@mui/joy";
import { CssVarsProvider } from "@mui/joy/styles";
import { Box, Container, ListItemIcon, Menu, MenuItem } from "@mui/material";
import { NavLink } from "react-router-dom";
import Basket from "./Basket";
import { CartItem } from "../../../lib/types/search";
import { useGlobals } from "../../hooks/useGlobals";
import { serverApi } from "../../../lib/config";
import { MemberType } from "../../../lib/enums/member.enum";

export interface SiteNavbarProps {
    cartItems: CartItem[];
    onAdd: (item: CartItem) => void;
    onRemove: (item: CartItem) => void;
    onDelete: (item: CartItem) => void;
    onDeleteAll: () => void;
    setSignupOpen: (isOpen: boolean) => void;
    setloginOpen: (isOpen: boolean) => void;
    handleLogoutClick: (e: React.MouseEvent<HTMLElement>) => void;
    anchorEl: HTMLElement | null;
    handleCloseLogout: () => void;
    handleLogoutRequest: () => void;
}

export default function SiteNavbar(props: SiteNavbarProps) {
    const {
        cartItems,
        onAdd,
        onRemove,
        onDelete,
        onDeleteAll,
        setSignupOpen,
        setloginOpen,
        handleLogoutClick,
        anchorEl,
        handleCloseLogout,
        handleLogoutRequest,
    } = props;
    const { authMember } = useGlobals();

    return (
        <header className="site-navbar">
            <Container className="site-navbar-inner">
                <NavLink to="/" className="site-navbar-brand" aria-label="FarmBox home">
                    <img src="/icons2/FarmBox.logo.png" alt="FarmBox" />
                </NavLink>
                <Box component="nav" className="site-navbar-links" aria-label="Main navigation">
                    <NavLink exact to="/" activeClassName="site-navbar-link-active">
                        Home
                    </NavLink>
                    <NavLink to="/products" activeClassName="site-navbar-link-active">
                        Products
                    </NavLink>
                    <NavLink to="/stores" activeClassName="site-navbar-link-active">
                        Stores
                    </NavLink>
                    {authMember?.memberType === MemberType.USER && (
                        <NavLink to="/orders" activeClassName="site-navbar-link-active">
                            Orders
                        </NavLink>
                    )}
                    {authMember && (
                        <NavLink to="/member-page" activeClassName="site-navbar-link-active">
                            My Page
                        </NavLink>
                    )}
                    <NavLink to="/help" activeClassName="site-navbar-link-active">
                        Help
                    </NavLink>
                </Box>
                <Box className="site-navbar-actions">
                    {authMember?.memberType !== MemberType.SHOP && (
                        <Box className="site-navbar-cart">
                            <Basket
                                cartItems={cartItems}
                                onAdd={onAdd}
                                onRemove={onRemove}
                                onDelete={onDelete}
                                onDeleteAll={onDeleteAll}
                            />
                        </Box>
                    )}
                    {!authMember ? (
                        <CssVarsProvider>
                            <>
                                <JoyButton
                                    className="site-navbar-login"
                                    variant="outlined"
                                    onClick={() => setloginOpen(true)}
                                >
                                    Login
                                </JoyButton>
                                <JoyButton
                                    className="site-navbar-signup"
                                    variant="solid"
                                    onClick={() => setSignupOpen(true)}
                                >
                                    Sign up
                                </JoyButton>
                            </>
                        </CssVarsProvider>
                    ) : (
                        <>
                            <button
                                type="button"
                                className="site-navbar-avatar"
                                onClick={handleLogoutClick}
                                aria-label="Open account menu"
                                aria-haspopup="menu"
                            >
                                {authMember.memberImage ? (
                                    <img src={`${serverApi}/${authMember.memberImage}`} alt="" />
                                ) : (
                                    <AccountCircleIcon className="site-navbar-avatar-icon" aria-hidden="true" />
                                )}
                            </button>
                            <Menu
                                anchorEl={anchorEl}
                                id="account-menu"
                                open={Boolean(anchorEl)}
                                onClose={handleCloseLogout}
                                onClick={handleCloseLogout}
                                PaperProps={{
                                    elevation: 0,
                                    sx: {
                                        overflow: "visible",
                                        filter: "drop-shadow(0px 2px 8px rgba(0,0,0,0.2))",
                                        mt: 1.5,
                                    },
                                }}
                                transformOrigin={{ horizontal: "right", vertical: "top" }}
                                anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
                            >
                                <MenuItem onClick={handleLogoutRequest}>
                                    <ListItemIcon>
                                        <Logout fontSize="small" />
                                    </ListItemIcon>
                                    Logout
                                </MenuItem>
                            </Menu>
                        </>
                    )}
                </Box>
            </Container>
        </header>
    );
}
