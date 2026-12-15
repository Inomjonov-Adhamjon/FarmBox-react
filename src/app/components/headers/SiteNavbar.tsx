import { Logout } from "@mui/icons-material";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import SearchIcon from "@mui/icons-material/Search";
import { Button as JoyButton } from "@mui/joy";
import { CssVarsProvider } from "@mui/joy/styles";
import { Box, Container, ListItemIcon, Menu, MenuItem } from "@mui/material";
import { FormEvent, useEffect, useState } from "react";
import { NavLink, useHistory, useLocation } from "react-router-dom";
import Basket from "./Basket";
import { CartItem } from "../../../lib/types/search";
import { useGlobals } from "../../hooks/useGlobals";
import { profileImageUrl } from "../../../lib/config";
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
    const history = useHistory();
    const location = useLocation();
    const searchFromUrl = new URLSearchParams(location.search).get("search") ?? "";
    const [searchText, setSearchText] = useState(searchFromUrl);
    const [isScrolled, setIsScrolled] = useState(() => window.scrollY > 60);

    useEffect(() => {
        setSearchText(searchFromUrl);
    }, [searchFromUrl]);

    useEffect(() => {
        const handleScroll = () => setIsScrolled(window.scrollY > 60);
        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    const handleSearch = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const query = searchText.trim();
        history.push(query ? `/products?search=${encodeURIComponent(query)}` : "/products");
    };

    return (
        <header className={`site-navbar${isScrolled ? " site-navbar-scrolled" : ""}`}>
            <Container className="site-navbar-inner">
                <Box className="site-navbar-top">
                    <NavLink to="/" className="site-navbar-brand" aria-label="FarmBox home">
                        <img src="/icons2/FarmBox.logo.png" alt="FarmBox" />
                    </NavLink>
                    <form className="site-navbar-search" role="search" onSubmit={handleSearch}>
                        <label className="visually-hidden" htmlFor="site-navbar-search">
                            Search products
                        </label>
                        <input
                            id="site-navbar-search"
                            type="search"
                            placeholder="Search seasonal produce or farms..."
                            value={searchText}
                            onChange={(event) => setSearchText(event.target.value)}
                        />
                        <button type="submit" aria-label="Search">
                            <SearchIcon aria-hidden="true" />
                        </button>
                    </form>
                    <Box className="site-navbar-actions">
                        {!authMember && (
                            <CssVarsProvider>
                                <Box className="site-navbar-auth">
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
                                </Box>
                            </CssVarsProvider>
                        )}
                        {authMember && (
                            <Box className="site-navbar-shipping">
                                <LocalShippingOutlinedIcon aria-hidden="true" />
                                <span>Free farm-direct shipping over $100</span>
                            </Box>
                        )}
                    </Box>
                </Box>

                <Box className="site-navbar-bottom">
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
                    <Box className="site-navbar-utilities">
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
                        <button
                            type="button"
                            className="site-navbar-avatar"
                            onClick={authMember ? handleLogoutClick : () => setloginOpen(true)}
                            aria-label={authMember ? "Open account menu" : "Log in"}
                            aria-haspopup={authMember ? "menu" : undefined}
                        >
                            {authMember?.memberImage ? (
                                <img src={profileImageUrl(authMember.memberImage)} alt="" />
                            ) : (
                                <AccountCircleIcon className="site-navbar-avatar-icon" aria-hidden="true" />
                            )}
                        </button>
                        {authMember && (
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
                                        filter: "drop-shadow(0px 2px 8px rgba(var(--color-black-rgb), 0.2))",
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
                        )}
                    </Box>
                </Box>
            </Container>
        </header>
    );
}
