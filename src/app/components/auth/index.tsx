import React, { useState } from "react";
import {
  ArrowBack,
  LockOutlined,
  LocationOnOutlined,
  PersonOutline,
  PhoneOutlined,
  StorefrontOutlined,
  Visibility,
  VisibilityOff,
} from "@mui/icons-material";
import {
  Backdrop,
  Box,
  Button,
  Fade,
  IconButton,
  InputAdornment,
  MenuItem,
  Modal,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import { Messages } from "../../../lib/config";
import { MemberType, StoreType } from "../../../lib/enums/member.enum";
import { LoginInput, MemberInput, StoreInput, StoreLoginInput } from "../../../lib/types/member";
import { sweetErrorHandling, sweetTopSuccessAlert } from "../../../lib/sweetAlert";
import { useGlobals } from "../../hooks/useGlobals";
import MemberService from "../../services/Member.Service";
import "../../../css/auth.css";

type AccountType = MemberType.USER | MemberType.SHOP;

const storeTypeLabels: Record<StoreType, string> = {
  [StoreType.FRUIT_STORE]: "Fruit",
  [StoreType.VEGETABLE_STORE]: "Vegetables",
  [StoreType.MEAT_STORE]: "Meat",
  [StoreType.DAIRY_STORE]: "Dairy",
  [StoreType.BREAD_STORE]: "Bakery",
};

interface AuthenticationModalProps {
  signupOpen: boolean;
  loginOpen: boolean;
  handleSignupClose: () => void;
  handleLoginClose: () => void;
  handleSignupOpen: () => void;
  handleLoginOpen: () => void;
}

export default function AuthenticationModal(props: AuthenticationModalProps) {
  const {
    signupOpen,
    loginOpen,
    handleSignupClose,
    handleLoginClose,
    handleSignupOpen,
    handleLoginOpen,
  } = props;
  const { setAuthMember } = useGlobals();
  const isOpen = signupOpen || loginOpen;

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isErrorAlertOpen, setIsErrorAlertOpen] = useState(false);
  const [signupName, setSignupName] = useState("");
  const [signupPhone, setSignupPhone] = useState("");
  const [signupAddress, setSignupAddress] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [signupPasswordConfirm, setSignupPasswordConfirm] = useState("");
  const [loginName, setLoginName] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [signupType, setSignupType] = useState<AccountType>(MemberType.USER);
  const [loginType, setLoginType] = useState<AccountType>(MemberType.USER);
  const [storeType, setStoreType] = useState<StoreType | "">("");
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [showSignupPasswordConfirm, setShowSignupPasswordConfirm] = useState(false);
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  const clearSignupFields = () => {
    setSignupName("");
    setSignupPhone("");
    setSignupAddress("");
    setSignupPassword("");
    setSignupPasswordConfirm("");
    setStoreType("");
    setShowSignupPassword(false);
    setShowSignupPasswordConfirm(false);
  };

  const clearLoginFields = () => {
    setLoginName("");
    setLoginPassword("");
    setShowLoginPassword(false);
  };

  const closeAuth = () => {
    handleSignupClose();
    handleLoginClose();
    clearSignupFields();
    clearLoginFields();
  };

  const showAuthError = async (err: unknown) => {
    setIsErrorAlertOpen(true);
    await new Promise<void>((resolve) => window.setTimeout(resolve, 0));
    try {
      await sweetErrorHandling(err);
    } finally {
      setIsErrorAlertOpen(false);
    }
  };

  const handleSignupRequest = async () => {
    setIsSubmitting(true);
    try {
      const name = signupName.trim();
      const phone = signupPhone.trim();
      const address = signupAddress.trim();
      if (!name || !phone || !address || !signupPassword.trim() || !signupPasswordConfirm.trim()) {
        throw new Error(Messages.error3);
      }
      if (signupPassword !== signupPasswordConfirm) {
        throw new Error("Passwords do not match.");
      }

      let signupInput: MemberInput | StoreInput;
      if (signupType === MemberType.SHOP) {
        if (!storeType) throw new Error(Messages.error3);
        signupInput = {
          memberType: MemberType.SHOP,
          storeName: name,
          storePhone: phone,
          storeAddress: address,
          storePassword: signupPassword,
          storeType,
        };
      } else {
        signupInput = {
          memberType: MemberType.USER,
          memberName: name,
          memberPhone: phone,
          memberAddress: address,
          memberPassword: signupPassword,
        };
      }

      const result = await new MemberService().signup(signupInput);
      setAuthMember(result);
      closeAuth();
    } catch (err) {
      console.error("Could not sign up:", err);
      setIsSubmitting(false);
      clearSignupFields();
      await showAuthError(err);
      return;
    } finally {
      setIsSubmitting(false);
    }

    await sweetTopSuccessAlert("Signed up successfully", 1500);
  };

  const handleLoginRequest = async () => {
    setIsSubmitting(true);
    try {
      const name = loginName.trim();
      if (!name || !loginPassword.trim()) throw new Error(Messages.error3);

      const loginInput: LoginInput | StoreLoginInput = loginType === MemberType.SHOP
        ? {
          memberType: MemberType.SHOP,
          storeName: name,
          storePassword: loginPassword,
        }
        : {
          memberType: MemberType.USER,
          memberName: name,
          memberPassword: loginPassword,
        };

      const result = await new MemberService().login(loginInput);
      setAuthMember(result);
      closeAuth();
    } catch (err) {
      console.error("Could not log in:", err);
      setIsSubmitting(false);
      clearLoginFields();
      await showAuthError(err);
      return;
    } finally {
      setIsSubmitting(false);
    }

    await sweetTopSuccessAlert("Logged in successfully", 1500);
  };

  const handleSignupSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void handleSignupRequest();
  };

  const handleLoginSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void handleLoginRequest();
  };

  const handleSignupTypeChange = (_event: React.MouseEvent<HTMLElement>, value: AccountType | null) => {
    if (value) setSignupType(value);
  };

  const handleLoginTypeChange = (_event: React.MouseEvent<HTMLElement>, value: AccountType | null) => {
    if (value) setLoginType(value);
  };

  const passwordAdornment = (visible: boolean, onToggle: () => void, label: string) => (
    <InputAdornment position="end">
      <IconButton
        aria-label={visible ? `Hide ${label}` : `Show ${label}`}
        onClick={onToggle}
        edge="end"
        size="small"
        type="button"
      >
        {visible ? <VisibilityOff /> : <Visibility />}
      </IconButton>
    </InputAdornment>
  );

  return (
    <Modal
      open={isOpen}
      onClose={closeAuth}
      disableEnforceFocus={isErrorAlertOpen}
      closeAfterTransition
      className="auth-modal-root"
      aria-labelledby="auth-dialog-title"
      BackdropComponent={Backdrop}
      BackdropProps={{
        timeout: 250,
        sx: { backgroundColor: "rgba(var(--color-black-rgb), 0.45)" },
      }}
    >
      <Fade in={isOpen}>
        <Box
          className={`auth-stage ${signupOpen ? "auth-stage-signup" : "auth-stage-login"}`}
          role="dialog"
          aria-modal="true"
          aria-labelledby="auth-dialog-title"
        >
          {!signupOpen && loginOpen && (
            <section className="auth-card auth-login-card" aria-label="Log in">
            <div
              className="auth-login-cover"
              style={{
                backgroundImage:
                  'linear-gradient(rgba(var(--color-secondary-rgb), 0.16), rgba(var(--color-secondary-rgb), 0.22)), url("/images/login%20signup%20leaves.jpg")',
              }}
            >
              <img className="auth-brand-mark" src="/icons2/main-icon.png" alt="FarmBox" />
            </div>
            <div className="auth-login-content">
              <Typography id="auth-dialog-title" component="h1" className="auth-title">
                Welcome Back
              </Typography>
              <Typography className="auth-subtitle">Log in to your account</Typography>

              <ToggleButtonGroup
                exclusive
                size="small"
                value={loginType}
                onChange={handleLoginTypeChange}
                className="auth-account-toggle"
                aria-label="Account type"
              >
                <ToggleButton value={MemberType.USER}>Member</ToggleButton>
                <ToggleButton value={MemberType.SHOP}>Store</ToggleButton>
              </ToggleButtonGroup>

              <Box
                component="form"
                className="auth-form auth-login-form"
                autoComplete="off"
                onSubmit={handleLoginSubmit}
              >
                <TextField
                  className="auth-input"
                  placeholder={loginType === MemberType.SHOP ? "Store name" : "Username"}
                  inputProps={{ "aria-label": loginType === MemberType.SHOP ? "Store name" : "Username" }}
                  autoComplete="off"
                  value={loginName}
                  onChange={(event) => setLoginName(event.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <PersonOutline />
                      </InputAdornment>
                    ),
                  }}
                  fullWidth
                  required
                />
                <TextField
                  className="auth-input"
                  placeholder="Password"
                  inputProps={{ "aria-label": "Password" }}
                  type={showLoginPassword ? "text" : "password"}
                  autoComplete="off"
                  value={loginPassword}
                  onChange={(event) => setLoginPassword(event.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LockOutlined />
                      </InputAdornment>
                    ),
                    endAdornment: passwordAdornment(
                      showLoginPassword,
                      () => setShowLoginPassword((visible) => !visible),
                      "password",
                    ),
                  }}
                  fullWidth
                  required
                />
                <Typography className="auth-forgot-password">Forgot Password?</Typography>
                <Button className="auth-submit-button" variant="contained" type="submit" fullWidth disabled={isSubmitting}>
                  {isSubmitting ? "Logging in..." : "Log In"}
                </Button>
              </Box>

              <Typography className="auth-switch-prompt">
                Don&apos;t have an account?{" "}
                <button type="button" onClick={handleSignupOpen}>
                  Sign up
                </button>
              </Typography>
            </div>
            </section>
          )}

          {signupOpen && (
            <section className="auth-card auth-signup-card" aria-label="Sign up">
            <IconButton className="auth-back-button" aria-label="Close authentication" onClick={closeAuth}>
              <ArrowBack />
            </IconButton>
            <div className="auth-signup-content">
              <Typography id="auth-dialog-title" component="h1" className="auth-title">
                Register
              </Typography>
              <Typography className="auth-subtitle">Create your FarmBox account</Typography>

              <ToggleButtonGroup
                exclusive
                size="small"
                value={signupType}
                onChange={handleSignupTypeChange}
                className="auth-account-toggle"
                aria-label="Account type"
              >
                <ToggleButton value={MemberType.USER}>Member</ToggleButton>
                <ToggleButton value={MemberType.SHOP}>Store</ToggleButton>
              </ToggleButtonGroup>

              <Box
                component="form"
                className={`auth-form auth-signup-form ${
                  signupType === MemberType.SHOP ? "auth-signup-store-mode" : "auth-signup-member-mode"
                }`}
                autoComplete="off"
                onSubmit={handleSignupSubmit}
              >
                <TextField
                  className="auth-input auth-signup-name"
                  placeholder={signupType === MemberType.SHOP ? "Store name" : "Full name"}
                  inputProps={{ "aria-label": signupType === MemberType.SHOP ? "Store name" : "Full name" }}
                  autoComplete="off"
                  value={signupName}
                  onChange={(event) => setSignupName(event.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <PersonOutline />
                      </InputAdornment>
                    ),
                  }}
                  fullWidth
                  required
                />
                <TextField
                  className="auth-input auth-signup-phone"
                  placeholder="Phone number"
                  inputProps={{ "aria-label": "Phone number" }}
                  type="tel"
                  autoComplete="off"
                  value={signupPhone}
                  onChange={(event) => setSignupPhone(event.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <PhoneOutlined />
                      </InputAdornment>
                    ),
                  }}
                  fullWidth
                  required
                />
                <TextField
                  className="auth-input auth-signup-address"
                  placeholder="Address"
                  inputProps={{ "aria-label": "Address" }}
                  autoComplete="off"
                  value={signupAddress}
                  onChange={(event) => setSignupAddress(event.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LocationOnOutlined />
                      </InputAdornment>
                    ),
                  }}
                  fullWidth
                  required
                />
                {signupType === MemberType.SHOP && (
                  <TextField
                    className="auth-input auth-store-type auth-signup-store-type"
                    select
                    value={storeType}
                    inputProps={{ "aria-label": "Store type" }}
                    SelectProps={{
                      displayEmpty: true,
                      renderValue: (selected) =>
                        typeof selected === "string" && selected
                          ? storeTypeLabels[selected as StoreType] ?? selected
                          : <span className="auth-select-placeholder">Select store type</span>,
                    }}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <StorefrontOutlined />
                        </InputAdornment>
                      ),
                    }}
                    onChange={(event) => setStoreType(event.target.value as StoreType)}
                    fullWidth
                    required
                  >
                    <MenuItem value="" disabled>
                      Select store type
                    </MenuItem>
                    {Object.values(StoreType).map((type) => (
                      <MenuItem key={type} value={type}>
                        {storeTypeLabels[type]}
                      </MenuItem>
                    ))}
                  </TextField>
                )}
                <TextField
                  className="auth-input auth-signup-password"
                  placeholder="Password"
                  inputProps={{ "aria-label": "Password" }}
                  type={showSignupPassword ? "text" : "password"}
                  autoComplete="off"
                  value={signupPassword}
                  onChange={(event) => setSignupPassword(event.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LockOutlined />
                      </InputAdornment>
                    ),
                    endAdornment: passwordAdornment(
                      showSignupPassword,
                      () => setShowSignupPassword((visible) => !visible),
                      "password",
                    ),
                  }}
                  fullWidth
                  required
                />
                <TextField
                  className="auth-input auth-signup-confirm"
                  placeholder="Confirm password"
                  inputProps={{ "aria-label": "Confirm password" }}
                  type={showSignupPasswordConfirm ? "text" : "password"}
                  autoComplete="off"
                  value={signupPasswordConfirm}
                  onChange={(event) => setSignupPasswordConfirm(event.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LockOutlined />
                      </InputAdornment>
                    ),
                    endAdornment: passwordAdornment(
                      showSignupPasswordConfirm,
                      () => setShowSignupPasswordConfirm((visible) => !visible),
                      "confirm password",
                    ),
                  }}
                  fullWidth
                  required
                />
                <Button
                  className="auth-submit-button auth-signup-submit"
                  variant="contained"
                  type="submit"
                  fullWidth
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Signing up..." : "Sign Up"}
                </Button>
              </Box>

              <Typography className="auth-switch-prompt">
                Already have an account?{" "}
                <button type="button" onClick={handleLoginOpen}>
                  Log in
                </button>
              </Typography>
            </div>
            </section>
          )}
        </Box>
      </Fade>
    </Modal>
  );
}
