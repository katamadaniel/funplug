import React, { useState } from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { signup, signupWithGoogle, fetchProfile } from './services/userService';
import { parseApiError } from './utils/errorHandler';
import usePageMeta from './hooks/usePageMeta';
import GoogleAuthButton from './components/auth/GoogleAuthButton';
import LocationSelector from './components/LocationSelector';
import PhoneNumberInput from './components/PhoneNumberInput';
import {
  isValidPhoneNumber,
  normalizePhoneNumber,
} from './utils/phoneUtils';
import { Container, TextField, Button, Select, MenuItem, InputLabel, FormControl, Typography, IconButton,
  InputAdornment, Checkbox, FormControlLabel, Dialog, DialogTitle, DialogContent, DialogActions, Snackbar, Alert,
  Paper, Divider, Box, Link as MuiLink } from '@mui/material';
import { Visibility, VisibilityOff } from '@mui/icons-material';
import '@fortawesome/fontawesome-free/css/all.min.css';

const category = [
  'Creative Artist', 'Event Host', 'Event Planner', 'Vendor Services'
];

const googleAuthEnabled = Boolean(process.env.REACT_APP_GOOGLE_CLIENT_ID);

const Signup = ({ setIsAuthenticated, setUser, setProfileComplete }) => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    phone: '',
    country: '',
    city: '',
    gender: '',
    category: '',
    password: '',
    firstName: '',
    lastName: '',
    agreedToTerms: false,
  });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);

  const [toast, setToast] = useState({
    open: false,
    message: "",
    severity: "info",
  });

  const navigate = useNavigate();

  usePageMeta({
    title: 'Join FunPlug | Event Creator & Vendor Signup',
    description: 'Create your free FunPlug account to sell tickets, book event services, and grow your event business.',
    keywords: 'FunPlug signup, event creator registration, vendor signup, event ticket seller account',
    url: typeof window !== 'undefined' ? `${window.location.origin}/signup` : '',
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

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const validateForm = () => {
    const newErrors = {};
    
    // Username validation
    if (!formData.username) {
      newErrors.username = 'Username is required';
    } else if (formData.username.length < 3) {
      newErrors.username = 'Username must be at least 3 characters';
    }
    
    // Email validation
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email address is invalid';
    }
    
    // Phone validation
    if (!formData.phone) {
      newErrors.phone = 'Phone number is required';
    } else if (!isValidPhoneNumber(formData.phone, formData.country)) {
      newErrors.phone = 'Enter a valid phone number for the selected country';
    }

    if (!formData.country) newErrors.country = 'Country is required';
    if (!formData.city) newErrors.city = 'City is required';
    
    // Gender validation
    if (!formData.gender) newErrors.gender = 'Gender is required';
    
    // Category validation
    if (!formData.category) newErrors.category = 'Category is required';
    
    // Password validation - match backend requirements
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters long';
    } else if (!/[a-z]/.test(formData.password)) {
      newErrors.password = 'Password must contain lowercase letters';
    } else if (!/[A-Z]/.test(formData.password)) {
      newErrors.password = 'Password must contain uppercase letters';
    } else if (!/[0-9]/.test(formData.password)) {
      newErrors.password = 'Password must contain numbers';
    } else if (!/[@$!%*?&]/.test(formData.password)) {
      newErrors.password = 'Password must contain a special character (@$!%*?&)';
    }
    
    // Terms agreement
    if (!formData.agreedToTerms) newErrors.agreedToTerms = 'You must agree to the terms and conditions';
    
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      showToast('Please fix the errors below', 'warning');
      return;
    }
    
    setErrors({});
    setLoading(true);
    
    try {
      await signup({
        ...formData,
        phone: normalizePhoneNumber(formData.phone, formData.country),
      });
      showToast('Account created successfully! Redirecting to login...', 'success');
      setTimeout(() => navigate('/login'), 1500);
    } catch (error) {
      console.error('Error signing up:', error);
      const parsedError = parseApiError(error);

      // Handle validation errors from backend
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
      showToast('Google sign-up was not completed. Please try again.', 'error');
      return;
    }

    if (!formData.agreedToTerms) {
      showToast('Please agree to the terms before continuing with Google.', 'warning');
      return;
    }

    setLoading(true);
    let googleToken;
    try {
      const result = await signupWithGoogle(credential);
      googleToken = result.token;
      localStorage.setItem('token', googleToken);
      const profile = await fetchProfile();

      setUser?.(profile);
      setIsAuthenticated?.(true);
      setProfileComplete?.(Boolean(profile.profileComplete));
      showToast('Account created. Complete your profile to start using FunPlug.', 'info');
      setTimeout(() => navigate('/profile'), 800);
    } catch (error) {
      if (googleToken && localStorage.getItem('token') === googleToken) {
        localStorage.removeItem('token');
      }
      console.error('Error signing up with Google:', error);
      showToast(parseApiError(error).message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="sm" sx={{ py: { xs: 3, sm: 6 } }}>
      <Paper
        elevation={0}
        sx={{
          maxWidth: 560,
          mx: 'auto',
          p: { xs: 2.5, sm: 4 },
          borderRadius: 4,
          bgcolor: 'background.paper',
          border: 1,
          borderColor: 'divider',
          boxShadow: (theme) => theme.palette.mode === 'dark'
            ? '0 18px 50px rgba(0,0,0,.24)'
            : '0 18px 50px rgba(24,32,51,.08)',
        }}
      >
      <Typography variant="h4" align="center" fontWeight={800} gutterBottom>
        Create your account
      </Typography>
      <Typography align="center" color="text.secondary" sx={{ mb: 2.5 }}>
        Join FunPlug to discover and manage event experiences.
      </Typography>
      <form onSubmit={handleSubmit}>
        <TextField
          fullWidth
          margin="normal"
          label="Username"
          name="username"
          value={formData.username}
          onChange={handleChange}
          error={!!errors.username}
          helperText={errors.username}
        />
        <TextField
          fullWidth
          margin="normal"
          label="Email"
          name="email"
          type="email"
          value={formData.email}
          onChange={handleChange}
          error={!!errors.email}
          helperText={errors.email}
        />
        <LocationSelector
          layout="grid"
          country={formData.country}
          city={formData.city}
          countryError={!!errors.country}
          cityError={!!errors.city}
          countryHelperText={errors.country}
          cityHelperText={errors.city}
          sx={{ mt: 2 }}
          onChange={(name, value) =>
            {
              setFormData((previous) => ({
                ...previous,
                [name]: value,
                ...(name === "country" ? { phone: "" } : {}),
              }));
              setErrors((previous) => ({
                ...previous,
                [name]: "",
                ...(name === "country" ? { phone: "" } : {}),
              }));
            }
          }
        />
        <PhoneNumberInput
          country={formData.country}
          value={formData.phone}
          margin="normal"
          onChange={(value) =>
            {
              setFormData((previous) => ({
                ...previous,
                phone: value,
              }));
              setErrors((previous) => ({ ...previous, phone: "" }));
            }
          }
          error={!!errors.phone}
          helperText={errors.phone}
        />
        <FormControl fullWidth margin="normal">
          <InputLabel>Gender</InputLabel>
          <Select
            name="gender"
            value={formData.gender}
            onChange={handleChange}
            error={!!errors.gender}
            MenuProps={{
              anchorOrigin: { vertical: 'bottom', horizontal: 'right' },
              transformOrigin: { vertical: 'top', horizontal: 'right' },
              PaperProps: {
                sx: {
                  maxWidth: '90vw',
                  overflow: 'hidden',
                },
              },
            }}
          >
            <MenuItem value=""><em>Select Gender</em></MenuItem>
            <MenuItem value="male">Male</MenuItem>
            <MenuItem value="female">Female</MenuItem>
            <MenuItem value="other">Other</MenuItem>
          </Select>
          {errors.gender && <Typography color="error">{errors.gender}</Typography>}
        </FormControl>
        <FormControl fullWidth margin="normal">
          <InputLabel>Category</InputLabel>
          <Select
            name="category"
            value={formData.category}
            onChange={handleChange}
            error={!!errors.category}
          >
            <MenuItem value=""><em>Select Category</em></MenuItem>
            {category.map((category) => (
              <MenuItem key={category} value={category}>{category}</MenuItem>
            ))}
          </Select>
          {errors.category && <Typography color="error">{errors.category}</Typography>}
        </FormControl>
        <TextField
          fullWidth
          margin="normal"
          label="Password"
          name="password"
          type={showPassword ? 'text' : 'password'}
          value={formData.password}
          onChange={handleChange}
          error={!!errors.password}
          helperText={errors.password}
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <IconButton onClick={togglePasswordVisibility}>
                  {showPassword ? <VisibilityOff /> : <Visibility />}
                </IconButton>
              </InputAdornment>
            ),
          }}
        />
        <FormControlLabel
          control={<Checkbox checked={formData.agreedToTerms} onChange={(e) => {
            setFormData({ ...formData, agreedToTerms: e.target.checked });
            if (e.target.checked) setErrors({ ...errors, agreedToTerms: '' });
          }} />}
          label={
            <Typography variant="body2">
              I agree to the{' '}
              <MuiLink component={RouterLink} to="/user-agreement" underline="hover" fontWeight={600}>
                User Agreement
              </MuiLink>
              {', '}
              <MuiLink component={RouterLink} to="/terms-of-service" underline="hover" fontWeight={600}>
                Terms of Service
              </MuiLink>
              {', and '}
              <MuiLink component={RouterLink} to="/privacy-policy" underline="hover" fontWeight={600}>
                Privacy Policy
              </MuiLink>
            </Typography>
          }
        />
        {errors.agreedToTerms && <Typography color="error">{errors.agreedToTerms}</Typography>}
        {googleAuthEnabled && (
          <Box sx={{ mt: 2 }}>
            <Divider sx={{ mb: 2, color: 'text.secondary' }}>or continue with Google</Divider>
            <GoogleAuthButton
              onCredential={handleGoogleCredential}
              disabled={loading || !formData.agreedToTerms}
            />
            {!formData.agreedToTerms && (
              <Typography variant="caption" color="text.secondary" display="block" align="center" sx={{ mt: 1 }}>
                Agree to the terms above to continue with Google.
              </Typography>
            )}
          </Box>
        )}
        <Button
        type="submit"
        variant="contained"
        color="primary"
        fullWidth
        sx={{ display: 'block', mt: 2.5, minHeight: 48, fontSize: '1rem' }}
        disabled={loading}
        >
          {loading ? <i className="fas fa-spinner fa-spin"></i> : 'Create account'}
        </Button>
      </form>
      <Typography align="center" sx={{ mt: 2 }}>
        Already have an account?{" "}
        <MuiLink component={RouterLink} to="/login" underline="hover" fontWeight={600}>
          Log in
        </MuiLink>
      </Typography>
      <Dialog open={termsOpen} onClose={() => setTermsOpen(false)}>
        <DialogTitle>Terms and Conditions</DialogTitle>
        <DialogContent>
        <p>**USER AGREEMENT** <br></br> 
*Effective Date: [Insert Date]* <br></br> 

Welcome to FunPlug, an event management platform that facilitates ticket sales and venue bookings. By accessing or using our services, you agree to comply with the following terms and conditions. Please read this agreement carefully.
<br></br>
---
<br></br>
<p><strong>1. Introduction</strong><br></br>
This User Agreement ("Agreement") governs your use of the FunPlug platform. By creating an account and using our services, you acknowledge and agree to be bound by these terms. If you do not agree, you must discontinue use of the platform immediately.
</p>

<p><strong>2. User Accounts & Responsibilities</strong>
  <ol>
    <li> You must be at least 18 years old to create an account.</li>
    <li> You are responsible for providing accurate and up-to-date information.</li>
    <li> You agree not to share your account credentials or allow unauthorized access.</li>
    <li> Prohibited activities include fraud, abuse, or any unlawful use of the platform.</li>
    </ol>
</p>
 
<p><strong>3. Event & Ticketing Policies</strong>
  <ol>
    <li> Event organizers are responsible for setting ticket prices and managing event details.</li>
    <li> Users purchasing tickets must ensure all details are correct before completing transactions.</li>
    <li> Refund policies are determined by the event organizer and must be clearly stated on the event page.</li>
    <li> The platform is not responsible for event cancellations, delays, or changes.</li>
    </ol>
</p>

<p><strong>4. Venue Booking Policies</strong>
<ol>
    <li> Users booking venues must adhere to the venue's terms and conditions.</li>
    <li> Bookings may require payment upfront, subject to refund and cancellation policies.</li>
    <li> Users are responsible for any damages or breaches of venue policies during the booking period.</li>
    </ol>
</p>

<p><strong>5. Payment Processing & Fees</strong>
<ol>
    <li> The platform supports multiple payment methods for ticket purchases and venue bookings.</li>
    <li> Service fees may apply and will be clearly disclosed before payment.</li>
    <li> Refunds are subject to the policies set by event organizers or venue providers.</li>
    </ol>
</p>

<p><strong>6. Cancellations & Refunds</strong>
  <ol>
    <li> Event cancellations are the responsibility of the event organizer.</li>
    <li> Venue cancellations are subject to the venue provider’s terms.</li>
    <li> Refund requests must be submitted within the stated timeframe and are subject to approval.</li>
  </ol>
</p>

<p><strong>7. User Conduct & Community Guidelines</strong>
  <ol>
    <li> Users must respect community guidelines and refrain from harassment or disruptive behavior.</li>
    <li> Misrepresentation of events or venues is strictly prohibited.</li>
    <li> The platform reserves the right to remove content or suspend accounts violating these policies.</li>
  </ol>
</p>

<p><strong>8. Content Ownership & Intellectual Property</strong>
  <ol>
    <li> Users retain ownership of the content they upload but grant the platform a license to use it for promotional purposes.</li>
    <li> Unauthorized use of copyrighted materials is prohibited.</li>
  </ol>
</p>

<p><strong>9. Privacy & Data Protection</strong>
  <ol>
    <li> User data is collected, stored, and protected per our [Privacy Policy].</li>
    <li> The platform may share data with third-party services for payment processing and analytics.</li>
  </ol>
</p>

<p><strong>10. Dispute Resolution</strong>
  <ol>
    <li> Disputes between users should be resolved amicably. If not, the platform may mediate but is not liable for user disputes.</li>
    <li> Legal disputes related to transactions will be handled under the applicable governing law.</li>
  </ol>
</p>

<p><strong>11. Termination & Account Suspension</strong>
  <ol>
    <li> The platform reserves the right to suspend or terminate accounts for policy violations.</li>
    <li> Users may appeal account suspensions by contacting customer support.</li>
  </ol>
</p>

<p><strong>12. Limitation of Liability</strong>
  <ol>
    <li> The platform is not liable for any losses arising from canceled events, incorrect bookings, or technical issues.</li>
    <li> Users acknowledge they assume the risks associated with attending events and booking venues.</li>
  </ol>
</p>

<p><strong>13. Modifications to the Agreement</strong>
  <ol>
    <li> The platform may update this Agreement from time to time. Users will be notified of significant changes.</li>
    <li> Continued use of the platform after changes take effect constitutes acceptance of the new terms.</li>
  </ol>
</p>

<p><strong>14. Governing Law & Jurisdiction</strong>
  <ol>
    <li> This Agreement shall be governed by the laws of The Republic of Kenya.</li>
    <li> Any legal disputes shall be resolved in the courts of The Republic of Kenya.</li>
  </ol>
</p>

By using FunPlug, you agree to these terms. If you have any questions, contact us at [Support Email].

</p>

        </DialogContent>
        <DialogActions>
          <Button variant="contained" sx={{ display: 'block', margin: '20px auto' }} onClick={() => setTermsOpen(false)} color="primary">Close</Button>
        </DialogActions>
      </Dialog>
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
      </Paper>
    </Container>
  );
};

export default Signup;

