import React, { useState } from "react";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import {
  login,
  loginWithGoogle,
  fetchProfile,
  resendVerification,
} from "./services/userService";
import { parseApiError } from "./utils/errorHandler";
import usePageMeta from "./hooks/usePageMeta";
import GoogleAuthButton from "./components/auth/GoogleAuthButton";
import {
  Container,
  Typography,
  TextField,
  Button,
  IconButton,
  InputAdornment,
  Box,
  Paper,
  Divider,
  Link as MuiLink,
  Snackbar,
  Alert,
} from "@mui/material";
import { Visibility, VisibilityOff } from "@mui/icons-material";

const googleAuthEnabled = Boolean(process.env.REACT_APP_GOOGLE_CLIENT_ID);

const Login = ({ setIsAuthenticated, setUser, setProfileComplete }) => {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [toast, setToast] = useState({
    open: false,
    message: "",
    severity: "info",
  });

  const navigate = useNavigate();

  usePageMeta({
    title: 'Login to FunPlug | Manage Bookings & Tickets',
    description: 'Securely sign in to your FunPlug account to manage event bookings, ticket sales, and payments.',
    keywords: 'FunPlug login, account sign in, event marketplace login, ticket seller login',
    url: typeof window !== 'undefined' ? `${window.location.origin}/login` : '',
  });

  const showToast = (message, severity = "info") => {
    setToast({ open: true, message, severity });
  };

  const handleCloseToast = () => {
    setToast((prev) => ({ ...prev, open: false }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors({ ...errors, [name]: "" });
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.email) newErrors.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(formData.email))
      newErrors.email = "Invalid email address";

    if (!formData.password) newErrors.password = "Password is required";
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setLoading(true);
    let sessionToken;

    try {
      const { token } = await login(formData);
      sessionToken = token;
      localStorage.setItem("token", token);

      const profile = await fetchProfile();

      if (profile.isBanned) {
        localStorage.removeItem("token");
        setIsAuthenticated(false);
        showToast(
          "Your account has been banned. Please contact support.",
          "error"
        );
        return;
      }

      if (!profile.isVerified) {
        try {
          await resendVerification(formData.email);
          showToast(
            "Your verification link expired. A new email has been sent.",
            "warning"
          );
        } catch {
          showToast(
            "Please verify your email before logging in.",
            "warning"
          );
        }

        localStorage.removeItem("token");
        setIsAuthenticated(false);
        return;
      }

      setUser(profile);
      setIsAuthenticated(true);
      setProfileComplete?.(Boolean(profile.profileComplete));
      showToast(
        profile.profileComplete
          ? "Login successful!"
          : "Welcome! Complete your profile details to continue.",
        profile.profileComplete ? "success" : "info"
      );

      setTimeout(() => navigate("/profile"), 800);
    } catch (err) {
      if (sessionToken && localStorage.getItem("token") === sessionToken) {
        localStorage.removeItem("token");
      }
      setIsAuthenticated(false);
      console.error("Login error:", err);
      const parsedError = parseApiError(err);

      // Handle validation errors
      if (parsedError.isValidationError) {
        setErrors(parsedError.fieldErrors);
        showToast(parsedError.message, "warning");
      } else {
        // Handle other errors
        showToast(parsedError.message, "error");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleCredential = async (credential) => {
    if (!credential) {
      showToast("Google sign-in was not completed. Please try again.", "error");
      return;
    }

    setLoading(true);
    let sessionToken;
    try {
      const { token } = await loginWithGoogle(credential);
      sessionToken = token;
      localStorage.setItem("token", token);
      const profile = await fetchProfile();

      if (profile.isBanned) {
        localStorage.removeItem("token");
        setIsAuthenticated(false);
        showToast("Your account has been banned. Please contact support.", "error");
        return;
      }

      setUser(profile);
      setIsAuthenticated(true);
      setProfileComplete?.(Boolean(profile.profileComplete));
      showToast(
        profile.profileComplete
          ? "Signed in with Google successfully."
          : "Welcome! Complete your profile details to continue.",
        profile.profileComplete ? "success" : "info"
      );
      setTimeout(() => navigate("/profile"), 800);
    } catch (err) {
      if (sessionToken && localStorage.getItem("token") === sessionToken) {
        localStorage.removeItem("token");
      }
      setIsAuthenticated(false);
      console.error("Google login error:", err);
      showToast(parseApiError(err).message, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="sm" sx={{ py: { xs: 3, sm: 6 } }}>
      <Paper
        elevation={0}
        sx={{
          maxWidth: 460,
          mx: "auto",
          p: { xs: 2.5, sm: 4 },
          borderRadius: 4,
          bgcolor: "background.paper",
          border: 1,
          borderColor: "divider",
          boxShadow: (theme) => theme.palette.mode === "dark"
            ? "0 18px 50px rgba(0,0,0,.24)"
            : "0 18px 50px rgba(24,32,51,.08)",
        }}
      >
        <Typography variant="h4" align="center" fontWeight={800} gutterBottom>
          Welcome back
        </Typography>
        <Typography align="center" color="text.secondary" sx={{ mb: 2.5 }}>
          Sign in to manage your FunPlug account.
        </Typography>

        {googleAuthEnabled && (
          <>
            <GoogleAuthButton
              onCredential={handleGoogleCredential}
              disabled={loading}
            />
            <Divider sx={{ my: 2.5, color: "text.secondary" }}>or use email</Divider>
          </>
        )}

        <Box component="form" onSubmit={handleSubmit}>
        <TextField
          label="Email"
          fullWidth
          margin="normal"
          name="email"
          value={formData.email}
          onChange={handleChange}
          error={!!errors.email}
          helperText={errors.email}
        />

        <TextField
          label="Password"
          fullWidth
          margin="normal"
          name="password"
          type={showPassword ? "text" : "password"}
          value={formData.password}
          onChange={handleChange}
          error={!!errors.password}
          helperText={errors.password}
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <IconButton onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? <VisibilityOff /> : <Visibility />}
                </IconButton>
              </InputAdornment>
            ),
          }}
        />

        <Button
          type="submit"
          variant="contained"
          fullWidth
          sx={{ mt: 2, minHeight: 48, fontSize: "1rem" }}
          disabled={loading}
        >
          {loading ? "Logging in..." : "Login"}
        </Button>
        </Box>

        <Typography align="center" sx={{ mt: 2.5 }}>
          Don&apos;t have an account?{" "}
          <MuiLink component={RouterLink} to="/signup" underline="hover" fontWeight={600}>
            Create one
          </MuiLink>
        </Typography>

        <Typography align="center" sx={{ mt: 1 }}>
          <MuiLink component={RouterLink} to="/reset" underline="hover" fontWeight={600}>
            Forgot password?
          </MuiLink>
        </Typography>
      </Paper>

      <Snackbar
        open={toast.open}
        autoHideDuration={5000}
        onClose={handleCloseToast}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert
          onClose={handleCloseToast}
          severity={toast.severity}
          variant="filled"
          sx={(theme) => {
            const paletteColor =
              toast.severity === "success"
                ? theme.palette.primary
                : theme.palette[toast.severity] || theme.palette.info;

            return {
              width: "100%",
              borderRadius: 2,
              boxShadow: 4,
              bgcolor: paletteColor.main,
              color: paletteColor.contrastText,
              "& .MuiAlert-icon, & .MuiAlert-action": {
                color: "inherit",
              },
            };
          }}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default Login;
