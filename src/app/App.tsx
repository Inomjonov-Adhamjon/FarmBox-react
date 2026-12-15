import React, { useEffect, useState } from "react";
import { Redirect, Route, Switch, useLocation } from "react-router-dom";
import HomePage from "./screens/homePage";
import ProductsPage from "./screens/productsPage";
import StoresPage from "./screens/storesPage";
import OrdersPage from "./screens/ordersPage";
import UserPage from "./screens/userPage";
import HelpPage from "./screens/helpPage";
import CouponDetailPage from "./screens/couponPage/CouponDetailPage";
import HomeNavbar from "./components/headers/HomeNavbar";
import SiteNavbar from "./components/headers/SiteNavbar";
import Footer from "./components/footer";
import useBasket from "./hooks/useBasket";
import AuthenticationModal from "./components/auth";
import { sweetErrorHandling, sweetTopSuccessAlert } from "../lib/sweetAlert";
import MemberService from "./services/Member.Service";
import { useGlobals } from "./hooks/useGlobals";
import { MemberType } from "../lib/enums/member.enum";
import "../css/app.css";
import "../css/navbar.css"
import "../css/footer.css"
// import Test from "./screens/Test";

function App() {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname, location.search]);

  const { authMember, setAuthMember } = useGlobals();
  const { cartItems, onAdd, onRemove, onDelete, onDeleteAll } = useBasket();
  const [signUpOpen, setsignUpOpen] = useState<boolean>(false);
  const [loginOpen, setloginOpen] = useState<boolean>(false);
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null)

  // Handlers
  const handleSignupClose = () => setsignUpOpen(false)
  const handleLoginClose = () => setloginOpen(false)
  const handleSignupOpen = () => {
    setloginOpen(false);
    setsignUpOpen(true);
  };
  const handleLoginOpen = () => {
    setsignUpOpen(false);
    setloginOpen(true);
  };
  const setSignupOpen = (isOpen: boolean) => {
    setsignUpOpen(isOpen);
    if (isOpen) setloginOpen(false);
  };
  const setLoginOpen = (isOpen: boolean) => {
    setloginOpen(isOpen);
    if (isOpen) setsignUpOpen(false);
  };

  const handleLogoutClick = (e: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(e.currentTarget);
  };

  const handleCloseLogout = () => setAnchorEl(null);
  const handleLogoutRequest = async () => {
    try {
      const member = new MemberService();
      await member.logout();

      setAuthMember(null);
      await sweetTopSuccessAlert("Logged out successfully", 1000);
    } catch (err) {
      console.error("Could not log out:", err);
      await sweetErrorHandling(err);
    }
  }

  return (
    <>
      {location.pathname === "/" ? (
        <HomeNavbar
          cartItems={cartItems}
          onAdd={onAdd}
          onRemove={onRemove}
          onDelete={onDelete}
          onDeleteAll={onDeleteAll}
          setSignupOpen={setSignupOpen}
          setloginOpen={setLoginOpen}
          anchorEl={anchorEl}
          handleLogoutClick={handleLogoutClick}
          handleCloseLogout={handleCloseLogout}
          handleLogoutRequest={handleLogoutRequest}
        />
      ) : (
        <SiteNavbar
          cartItems={cartItems}
          onAdd={onAdd}
          onRemove={onRemove}
          onDelete={onDelete}
          onDeleteAll={onDeleteAll}
          setSignupOpen={setSignupOpen}
          setloginOpen={setLoginOpen}
          anchorEl={anchorEl}
          handleLogoutClick={handleLogoutClick}
          handleCloseLogout={handleCloseLogout}
          handleLogoutRequest={handleLogoutRequest}
        />
      )}
      <Switch>
        <Route path="/coupons/:couponId">
          <CouponDetailPage onAdd={onAdd} />
        </Route>
        <Route path="/products">
          <ProductsPage onAdd={onAdd} />
        </Route>
        <Route path="/stores">
          <StoresPage />
        </Route>
        <Route path="/orders">
          {!authMember || authMember.memberType === MemberType.SHOP
            ? <Redirect to="/" />
            : <OrdersPage />}
        </Route>
        <Route path="/member-page">
          <UserPage />
        </Route>
        <Route path="/help">
          <HelpPage />
        </Route>
        <Route path="/">
          <HomePage onAdd={onAdd} />
          {/* <Test /> */}
        </Route>
      </Switch>
      <Footer />


      <AuthenticationModal
        signupOpen={signUpOpen}
        loginOpen={loginOpen}
        handleSignupClose={handleSignupClose}
        handleLoginClose={handleLoginClose}
        handleSignupOpen={handleSignupOpen}
        handleLoginOpen={handleLoginOpen}
      />
    </>
  );
}

export default App;
