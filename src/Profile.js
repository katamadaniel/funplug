import axios from "axios";
import React, { useCallback, useState, useEffect } from "react";
import {
  Grid, TextField, Button, Avatar, Typography, CircularProgress, Box,
  TableContainer,Table, TableBody, TableCell, TableHead, TableRow, IconButton,
  Stack, Rating, Chip, Divider, Paper, Alert, Snackbar, MenuItem
} from "@mui/material";
import usePageMeta from "./hooks/usePageMeta";
import VerifiedIcon from "@mui/icons-material/Verified";
import LanguageIcon from "@mui/icons-material/Language";
import InstagramIcon from "@mui/icons-material/Instagram";
import TwitterIcon from "@mui/icons-material/Twitter";
import FacebookIcon from "@mui/icons-material/Facebook";
import LinkedInIcon from "@mui/icons-material/LinkedIn";
import PhotoCamera from "@mui/icons-material/PhotoCamera";

import { fetchProfile, updateProfile, logoutUser, fetchWalletOverview, requestWithdrawal } from "./services/userService";
import { getAvatarUrl } from "./utils/avatar";
import {
  getFollowerAnalytics,
  getFollowerGrowth,
  getFollowers,
  sendBroadcastEmail
} from "./services/followService";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer
} from "recharts";
import LocationSelector from "./components/LocationSelector";
import PhoneNumberInput from "./components/PhoneNumberInput";
import {
  isValidPhoneNumber,
  normalizePhoneNumber,
} from "./utils/phoneUtils";

const API_URL = process.env.REACT_APP_API_URL;
const Profile = ({ token, setProfileComplete }) => {
  const [user, setUser] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [toast, setToast] = useState({ open: false, message: "", severity: "info" });
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileErrors, setProfileErrors] = useState({});
  const [activeTab, setActiveTab] = useState("about");
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [reviewsError, setReviewsError] = useState("");
  const [walletOverview, setWalletOverview] = useState(null);
  const [commissionRate, setCommissionRate] = useState(0);
  const [withdrawalRequests, setWithdrawalRequests] = useState([]);
  const [withdrawalAmount, setWithdrawalAmount] = useState("");
  const [withdrawalMethod, setWithdrawalMethod] = useState("mpesa");
  const [payoutDetails, setPayoutDetails] = useState("");
  const [userNote, setUserNote] = useState("");
  const [withdrawalStatusMessage, setWithdrawalStatusMessage] = useState("");
  const [walletLoading, setWalletLoading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [followers, setFollowers] = useState([]);
  const [followersLoading, setFollowersLoading] = useState(false);
  const [followersPage, setFollowersPage] = useState(0);
  const [followersTotal, setFollowersTotal] = useState(0);
  const [analytics, setAnalytics] = useState(null);
  const [growthData, setGrowthData] = useState([]);
  const [broadcastSubject, setBroadcastSubject] = useState("");
  const [broadcastMessage, setBroadcastMessage] = useState("");

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    phone: "",
    gender: "",
    category: "",
    biography: "",
    shortIntro: "",
    city: "",
    country: "",
    website: "",
    instagram: "",
    twitter: "",
    facebook: "",
    linkedin: "",
  });

  usePageMeta({
    title: user ? `${user.username} | FunPlug Profile` : 'Your FunPlug Profile',
    description: user
      ? `View ${user.username}'s FunPlug creator profile, event services, and booking options.`
      : 'Access your FunPlug creator profile, manage ticket sales, and request withdrawals.',
    keywords: 'FunPlug profile, event creator, ticket sales, withdrawal requests',
    url: typeof window !== 'undefined' ? `${window.location.origin}/profile` : '',
  });

  /** ---------------- LOAD PROFILE ---------------- */
  useEffect(() => {
    const loadProfile = async () => {
      try {
        const profile = await fetchProfile(token);
        setUser({
          ...profile,
          followers: profile.followersCount || 0,
          profileViews: profile.stats?.profileViews || 0,
        });
        setEditMode(profile.profileComplete === false);

        if (activeTab === "wallet") {
          await loadWallet();
        }

        setFormData({
          username: profile.username || "",
          email: profile.email || "",
          phone: profile.phone || "",
          gender: profile.gender || "",
          category: profile.category || "",
          biography: profile.biography || "",
          shortIntro: profile.shortIntro || "",
          city: profile.location?.city || "",
          country: profile.location?.country || "",
          website: profile.website || "",
          instagram: profile.socialLinks?.instagram || "",
          twitter: profile.socialLinks?.twitter || "",
          facebook: profile.socialLinks?.facebook || "",
          linkedin: profile.socialLinks?.linkedin || "",
        });

        if (profile.isBanned) {
          alert("Your account has been banned. Please contact support.");
          logoutUser();
        }
      } catch (err) {
        console.error("Profile load error:", err);
      }
    };

    loadProfile();
  }, [token]);

  const loadFollowers = useCallback(async (page = 0) => {
    if (!user?._id) return;
    if (followersLoading) return;

    try {
      setFollowersLoading(true);

      const data = await getFollowers(user._id, page);

      setFollowers((prev) =>
        page === 0 ? data.followers || [] : [...prev, ...(data.followers || [])]
      );

      setFollowersTotal(data.total || 0);
      setFollowersPage(page);

    } catch (err) {
      console.error("Followers load error:", err);
    } finally {
      setFollowersLoading(false);
    }
  }, [user?._id]);

  const loadAnalytics = useCallback(async () => {
    try {
      const data = await getFollowerAnalytics(user._id);
      setAnalytics(data);

    } catch (err) {
      console.error(err);
    }
  }, [user?._id]);

  const loadGrowth = useCallback(async () => {
    try {
      const data = await getFollowerGrowth(user._id);
      setGrowthData(data);
    } catch (err) {
      console.error(err);
    }
  }, [user?._id]);

  const handleBroadcast = async () => {
    try {
      await sendBroadcastEmail(user._id, {
        subject: broadcastSubject,
        message: broadcastMessage,
      });

      setBroadcastSubject("");
      setBroadcastMessage("");
      setStatusMessage("Broadcast sent successfully");
    } catch (err) {
      setStatusMessage("Failed to send broadcast");
    }
  };

  const loadWallet = async () => {
    if (!user?._id) return;
    try {
      setWalletLoading(true);
      const walletData = await fetchWalletOverview();
      setWalletOverview(walletData.wallet || { balance: 0, currency: 'KES' });
      setCommissionRate(walletData.commissionRate ?? 0);
      setWithdrawalRequests(walletData.withdrawalRequests || []);
      setUserNote('');
    } catch (err) {
      console.error('Error loading wallet data:', err);
    } finally {
      setWalletLoading(false);
    }
  };

  const handleRequestWithdrawal = async () => {
    setWithdrawalStatusMessage('Submitting withdrawal...');

    const amountValue = Number(withdrawalAmount);
    if (!amountValue || amountValue <= 0) {
      setWithdrawalStatusMessage('Enter a valid amount');
      return;
    }

    if (!walletOverview || amountValue > walletOverview.balance) {
      setWithdrawalStatusMessage('Insufficient wallet balance');
      return;
    }

    try {
      const request = await requestWithdrawal({
        amount: amountValue,
        method: withdrawalMethod,
        payoutDetails,
        userNote,
      });

      setWithdrawalStatusMessage('Withdrawal request submitted successfully.');
      setWithdrawalAmount('');
      setWithdrawalMethod('mpesa');
      setPayoutDetails('');
      setUserNote('');
      setWalletOverview((prev) => ({
        ...prev,
        balance: prev.balance - amountValue,
      }));
      setWithdrawalRequests((prev) => [request, ...prev]);
    } catch (err) {
      console.error('Withdrawal request failed:', err);
      setWithdrawalStatusMessage(err?.message || 'Withdrawal request failed');
    }
  };

  const fetchUserReviews = useCallback(async () => {
    if (!user?._id) return;
    try {
      setReviewsLoading(true);
      setReviewsError("");
      const res = await axios.get(`${API_URL}/api/reviews/user/${user._id}`);
      setReviews(res.data.reviews || []);
      setUser((previous) => ({
        ...previous,
        averageRating: res.data.averageRating || 0,
        reviewCount: res.data.reviewCount || 0,
      }));
    } catch (error) {
      console.error("Reviews load error:", error);
      setReviewsError("Reviews could not be loaded. Please try again.");
    } finally {
      setReviewsLoading(false);
    }
  }, [user?._id]);

  useEffect(() => {
    if (!user?._id) return;

    if (activeTab === "followers") loadFollowers(0);
    if (activeTab === "analytics") {
      loadAnalytics();
      loadGrowth();
    }
  }, [activeTab, user?._id]);

  useEffect(() => {
    if (user?._id) fetchUserReviews();
  }, [user?._id, fetchUserReviews]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
    setProfileErrors((previous) => ({ ...previous, [name]: "" }));
  };

  const handleLocationChange = (name, value) => {
    setFormData((previous) => ({
      ...previous,
      [name]: value,
      ...(name === "country" ? { phone: "" } : {}),
    }));
    setProfileErrors((previous) => ({ ...previous, [name]: "" }));
  };

  const showToast = (message, severity = "info") => {
    setToast({ open: true, message, severity });
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Preview immediately
    const localPreview = URL.createObjectURL(file);
    setPreviewUrl(localPreview);

    const formData = new FormData();
    formData.append("avatar", file);

    try {
      setAvatarUploading(true);

      const res = await axios.put(
        `${API_URL}/api/users/profile`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setUser(res.data);
      setStatusMessage("Avatar updated successfully");
      showToast("Profile photo updated.", "success");
    } catch (err) {
      console.error(err);
      setStatusMessage("Avatar upload failed");
      showToast("Profile photo upload failed. Please try again.", "error");
      setPreviewUrl(null);
    } finally {
      setAvatarUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const nextErrors = {};
    if (!formData.username.trim() || formData.username.trim().length < 3) {
      nextErrors.username = "Enter a username with at least 3 characters.";
    }
    if (!formData.email.trim()) nextErrors.email = "Email is required.";
    if (!formData.phone.trim()) {
      nextErrors.phone = "Phone number is required.";
    } else if (!isValidPhoneNumber(formData.phone, formData.country)) {
      nextErrors.phone = "Enter a valid phone number for the selected country.";
    }
    if (formData.phone.trim() && !formData.country) {
      nextErrors.country = "Choose a country for your phone number.";
    }
    if (!formData.gender) nextErrors.gender = "Choose a gender.";
    if (!formData.category) nextErrors.category = "Choose a category.";
    if (Object.keys(nextErrors).length) {
      setProfileErrors(nextErrors);
      showToast("Complete the required account details to continue.", "warning");
      return;
    }

    setProfileErrors({});
    setProfileSaving(true);
    setStatusMessage("");

    const payload = new FormData();

    payload.append("username", formData.username);
    payload.append("email", formData.email);
    payload.append(
      "phone",
      normalizePhoneNumber(formData.phone, formData.country)
    );
    payload.append("gender", formData.gender);
    payload.append("category", formData.category);
    payload.append("biography", formData.biography);
    payload.append("shortIntro", formData.shortIntro);
    payload.append("website", formData.website);

    payload.append(
      "location",
      JSON.stringify({
        city: formData.city,
        country: formData.country,
      })
    );

    payload.append(
      "socialLinks",
      JSON.stringify({
        instagram: formData.instagram,
        twitter: formData.twitter,
        facebook: formData.facebook,
        linkedin: formData.linkedin,
      })
    );

    try {
      const updated = await updateProfile(payload, token);
      setUser(updated);
      setProfileComplete?.(Boolean(updated.profileComplete));
      setFormData((previous) => ({
        ...previous,
        username: updated.username || previous.username,
        email: updated.pendingEmail || updated.email || previous.email,
        phone: updated.phone || "",
        gender: updated.gender || "",
        category: updated.category || "",
      }));
      setEditMode(updated.profileComplete === false);
      setStatusMessage(updated.message || "Profile updated successfully.");
      showToast(
        updated.message || "Profile updated successfully.",
        updated.emailChangePending ? "info" : "success"
      );
    } catch (err) {
      const message = err?.response?.data?.message || err?.message || "Failed to update profile.";
      setStatusMessage(message);
      showToast(message, "error");
    } finally {
      setProfileSaving(false);
    }
  };

  const requestVerification = async () => {
    try {
      await axios.post(
        `${API_URL}/api/users/request-verification`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setUser((u) => ({
        ...u,
        verificationStatus: "pending",
      }));
    } catch (err) {
      alert("Verification request failed");
    }
  };

  if (!user) {
    return (
      <Box display="flex" justifyContent="center" mt={6}>
        <CircularProgress />
      </Box>
    );
  }

  /** ---------------- RENDER ---------------- */
  return (
    <Box
      sx={{
        width: "100%",
        maxWidth: 1080,
        mx: "auto",
        px: { xs: 1.5, sm: 2.5 },
        py: { xs: 2, sm: 3 },
        boxSizing: "border-box",
        overflow: "hidden",
      }}
    >
      <Paper sx={{ p: { xs: 2, md: 2.5 }, mb: 3, borderRadius: 3, bgcolor: (theme) => theme.palette.mode === "dark" ? "rgba(18,26,45,0.78)" : "rgba(255,255,255,0.82)", border: 1, borderColor: "divider", backdropFilter: "blur(16px)" }} elevation={0}>
        <Typography variant="h6" fontWeight={800}>Your FunPlug workspace</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          Keep your profile current, review feedback, watch your audience grow, and manage earnings from the tabs below.
        </Typography>
      </Paper>
      {user.profileComplete === false && (
        <Alert severity="info" sx={{ mb: 3, borderRadius: 3 }}>
          Complete your username, phone number, gender, and account category to unlock the rest of your FunPlug account.
        </Alert>
      )}
      {user.pendingEmail && (
        <Alert severity="warning" sx={{ mb: 3, borderRadius: 3 }}>
          Verify the email sent to {user.pendingEmail} to finish updating your email address.
        </Alert>
      )}
      {/* HEADER */}
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={{ xs: 2, sm: 3 }}
        alignItems={{ xs: "flex-start", sm: "center" }}
        sx={{ minWidth: 0 }}
      >
              <input
                type="file"
                accept="image/*"
                hidden
                id="avatar-upload-input"
                onChange={handleAvatarChange}
              />
        <Box position="relative" display="inline-block">
          <Avatar
            src={previewUrl || getAvatarUrl(user) || "/default-avatar.png"}
            sx={{ width: 96, height: 96 }}
          />

          <IconButton
            component="label"
            htmlFor="avatar-upload-input"
            sx={{
              position: "absolute",
              bottom: -4,
              right: -4,
              bgcolor: "background.paper",
              boxShadow: 1,
            }}
            disabled={avatarUploading}
          >
            <PhotoCamera />
          </IconButton>

          {avatarUploading && (
            <CircularProgress
              size={24}
              sx={{
                position: "absolute",
                top: "50%",
                left: "50%",
                mt: "-12px",
                ml: "-12px",
              }}
            />
          )}
        </Box>

        <Box flex={1} sx={{ minWidth: 0, width: "100%" }}>
          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
            <Typography
              variant="h5"
              sx={{ minWidth: 0, overflowWrap: "anywhere", fontWeight: 700 }}
            >
              {user.username}
            </Typography>
            {user.accountVerified && (
              <VerifiedIcon color="primary" titleAccess="Verified account" />
            )}
          </Stack>

          {/* Verification Status Logic */}
          {user.isVerified && (user.verificationStatus === "none" || user.verificationStatus === "rejected") && (
            <Chip
              label={user.verificationStatus === "rejected" ? "Request verification again" : "Request verification"}
              variant="outlined"
              onClick={requestVerification}
              sx={{ ml: 1, mt: 0.5 }}
            />
          )}

          {user.verificationStatus === "pending" && (
            <Chip label="Verification pending" color="warning" sx={{ ml: 1, mt: 0.5 }} />
          )}

          {user.shortIntro && (
            <Typography color="text.secondary">
              {user.shortIntro}
            </Typography>
          )}

          <Stack direction="row" spacing={1} alignItems="center" mt={1}>
            <Rating
              value={user.averageRating || 0}
              precision={0.5}
              readOnly
            />
            <Typography variant="body2" color="text.secondary">
              ({user.reviewCount || 0} {(user.reviewCount || 0) === 1 ? "review" : "reviews"})
            </Typography>
          </Stack>

          <Stack direction="row" spacing={{ xs: 2, sm: 3 }} mt={1} flexWrap="wrap">
            <Box>
              <Typography fontWeight={600}>{ user.followers || 0}</Typography>
              <Typography variant="caption" color="text.secondary">
                Followers
              </Typography>
            </Box>

            <Box>
              <Typography fontWeight={600}>{user.profileViews || 0}</Typography>
              <Typography variant="caption" color="text.secondary">
                Profile Views
              </Typography>
            </Box>
          </Stack>

          {(user.location?.city || user.location?.country) && (
            <Typography variant="body2" mt={0.5}>
              {user.location?.city}, {user.location?.country}
            </Typography>
          )}
        </Box>
      </Stack>

      <Stack
        direction="row"
        spacing={{ xs: 0.5, sm: 1 }}
        mt={3}
        flexWrap="wrap"
        useFlexGap
        sx={{ maxWidth: "100%" }}
      >
        <Button
          variant={activeTab === "about" ? "contained" : "text"}
          onClick={() => setActiveTab("about")}
        >
          About
        </Button>
        <Button
          variant={activeTab === "reviews" ? "contained" : "text"}
          onClick={() => setActiveTab("reviews")}
        >
          Reviews
        </Button>
        {user.profileComplete !== false && <Button
          variant={activeTab === "analytics" ? "contained" : "text"}
          onClick={() => setActiveTab("analytics")}
        >
          Analytics
        </Button>}
        {user.profileComplete !== false && <Button
          variant={activeTab === "followers" ? "contained" : "text"}
          onClick={() => setActiveTab("followers")}
        >
          Followers
        </Button>}
        {user.profileComplete !== false && <Button
          variant={activeTab === "wallet" ? "contained" : "text"}
          onClick={() => {
            setActiveTab("wallet");
            loadWallet();
          }}
        >
          Wallet
        </Button>}
      </Stack>

      {/* LINKS */}
      <Stack direction="row" spacing={1} mt={2} flexWrap="wrap">
        {user.website && (
          <IconButton href={user.website} target="_blank">
            <LanguageIcon />
          </IconButton>
        )}
        {user.socialLinks?.instagram && (
          <IconButton href={user.socialLinks.instagram} target="_blank">
            <InstagramIcon />
          </IconButton>
        )}
        {user.socialLinks?.twitter && (
          <IconButton href={user.socialLinks.twitter} target="_blank">
            <TwitterIcon />
          </IconButton>
        )}
        {user.socialLinks?.facebook && (
          <IconButton href={user.socialLinks.facebook} target="_blank">
            <FacebookIcon />
          </IconButton>
        )}
        {user.socialLinks?.linkedin && (
          <IconButton href={user.socialLinks.linkedin} target="_blank">
            <LinkedInIcon />
          </IconButton>
        )}
      </Stack>

      <Divider sx={{ my: 3 }} />
      {activeTab === "about" && (
          <Grid>
            <Box mt={3}>
            {/* EDIT BUTTONS */}
              {user.profileComplete !== false && !editMode && (
                <Button variant="outlined" onClick={() => setEditMode(true)}>
                  Edit Profile
                </Button>
              )}

            {/* EDIT FORMS */}
            {editMode && (
              <Box component="form" mt={3} onSubmit={handleSubmit}>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      label="Username"
                      name="username"
                      value={formData.username}
                      onChange={handleChange}
                      error={!!profileErrors.username}
                      helperText={profileErrors.username}
                      fullWidth
                      required
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      label="Email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleChange}
                      error={!!profileErrors.email}
                      helperText={profileErrors.email || "Email changes require verification."}
                      fullWidth
                      required
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <PhoneNumberInput
                      country={formData.country}
                      value={formData.phone}
                      onChange={(value) =>
                        {
                          setFormData((previous) => ({
                            ...previous,
                            phone: value,
                          }));
                          setProfileErrors((previous) => ({
                            ...previous,
                            phone: "",
                          }));
                        }
                      }
                      error={!!profileErrors.phone}
                      helperText={profileErrors.phone}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      select
                      label="Gender"
                      name="gender"
                      value={formData.gender}
                      onChange={handleChange}
                      error={!!profileErrors.gender}
                      helperText={profileErrors.gender}
                      fullWidth
                      required
                    >
                      {[...new Set([formData.gender, "male", "female", "other"])]
                        .filter(Boolean)
                        .map((gender) => (
                          <MenuItem key={gender} value={gender}>
                            {gender.charAt(0).toUpperCase() + gender.slice(1)}
                          </MenuItem>
                        ))}
                    </TextField>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      select
                      label="Account category"
                      name="category"
                      value={formData.category}
                      onChange={handleChange}
                      error={!!profileErrors.category}
                      helperText={profileErrors.category}
                      fullWidth
                      required
                    >
                      {[...new Set([
                        formData.category,
                        "Creative Artist",
                        "Event Host",
                        "Event Planner",
                        "Vendor Services",
                      ])]
                        .filter(Boolean)
                        .map((option) => (
                          <MenuItem key={option} value={option}>
                            {option}
                          </MenuItem>
                        ))}
                    </TextField>
                  </Grid>

                  <Grid item xs={12}>
                    <TextField
                      label="Short Intro"
                      name="shortIntro"
                      value={formData.shortIntro}
                      onChange={handleChange}
                      fullWidth
                    />
                  </Grid>

                  <Grid item xs={12}>
                    <LocationSelector
                      layout="grid"
                      country={formData.country}
                      city={formData.city}
                      required={false}
                      countryRequired={Boolean(formData.phone)}
                      countryError={!!profileErrors.country}
                      countryHelperText={profileErrors.country}
                      onChange={handleLocationChange}
                    />
                  </Grid>

                  <Grid item xs={12}>
                    <TextField
                      label="Website"
                      name="website"
                      value={formData.website}
                      onChange={handleChange}
                      fullWidth
                    />
                  </Grid>

                  {["instagram", "twitter", "facebook", "linkedin"].map((s) => (
                    <Grid item xs={12} sm={6} key={s}>
                      <TextField
                        label={s.charAt(0).toUpperCase() + s.slice(1)}
                        name={s}
                        value={formData[s]}
                        onChange={handleChange}
                        fullWidth
                      />
                    </Grid>
                  ))}

                  <Grid item xs={12}>
                    <TextField
                      label="Biography"
                      name="biography"
                      value={formData.biography}
                      onChange={handleChange}
                      fullWidth
                      multiline
                      rows={4}
                    />
                  </Grid>
                </Grid>

                <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} mt={3}>
                  {user.profileComplete !== false && (
                    <Button
                      type="button"
                      variant="outlined"
                      onClick={() => {
                        setFormData({
                          username: user.username || "",
                          email: user.email || "",
                          phone: user.phone || "",
                          gender: user.gender || "",
                          category: user.category || "",
                          biography: user.biography || "",
                          shortIntro: user.shortIntro || "",
                          city: user.location?.city || "",
                          country: user.location?.country || "",
                          website: user.website || "",
                          instagram: user.socialLinks?.instagram || "",
                          twitter: user.socialLinks?.twitter || "",
                          facebook: user.socialLinks?.facebook || "",
                          linkedin: user.socialLinks?.linkedin || "",
                        });
                        setProfileErrors({});
                        setEditMode(false);
                      }}
                    >
                      Cancel
                    </Button>
                  )}
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={profileSaving}
                    sx={{ minHeight: 44 }}
                  >
                    {profileSaving ? "Saving..." : "Save Changes"}
                  </Button>
                </Stack>
              </Box>
            )}
            </Box>
          </Grid>
      )}
      {activeTab === "reviews" && (
        <Box mt={3}>
          {reviewsError && <Alert severity="error" sx={{ mb: 2 }}>{reviewsError}</Alert>}
          {reviewsLoading ? (
            <CircularProgress />
          ) : reviewsError ? null : reviews.length === 0 ? (
            <Typography color="text.secondary">
              No reviews yet.
            </Typography>
          ) : (
            <Stack spacing={2}>
              {reviews.map((r) => (
                <Box
                  key={r._id}
                  sx={{
                    p: 2,
                    border: "1px solid",
                    borderColor: "divider",
                    borderRadius: 2,
                  }}
                >
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Typography fontWeight={600}>
                      {r.authorName || "Anonymous"}
                    </Typography>
                    <Rating value={r.rating} size="small" readOnly />
                    <Typography variant="caption" color="text.secondary">
                      {new Date(r.createdAt).toLocaleDateString()}
                    </Typography>
                  </Stack>
                  <Typography mt={1}>{r.text}</Typography>
                </Box>
              ))}
            </Stack>
          )}
          {!reviewsLoading && !reviewsError && reviews.length === 0 && (
            <Paper sx={{ p: 2.5, mt: 2, borderRadius: 3, bgcolor: "background.paper", border: 1, borderColor: "divider" }} elevation={0}>
              <Typography fontWeight={700}>Reviews will appear here.</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                Complete bookings and keep your profile details clear so clients can work with confidence.
              </Typography>
            </Paper>
          )}
        </Box>
      )}
      {activeTab === "wallet" && (
        <Box mt={3}>
          <Typography variant="h5" fontWeight={700} gutterBottom>
            Wallet Balance
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Track net earnings from successful bookings and submit a withdrawal request when your balance is ready.
          </Typography>

          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 3, borderRadius: 3, boxShadow: 1 }}>
                {walletLoading ? (
                  <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                    <CircularProgress />
                  </Box>
                ) : (
                  <Box>
                    <Typography
                      variant="h3"
                      sx={{
                        fontWeight: 800,
                        lineHeight: 1.05,
                        fontSize: { xs: "2rem", sm: "3rem" },
                        overflowWrap: "anywhere",
                      }}
                    >
                      {walletOverview?.currency || "KES"} {walletOverview?.balance?.toFixed(2) ?? "0.00"}
                    </Typography>
                    <Typography variant="subtitle1" color="text.secondary" sx={{ mt: 1 }}>
                      Available wallet balance
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                      Platform fee: {commissionRate * 100}% commission is already deducted from ticket earnings.
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                      This is the net amount available for withdrawal.
                    </Typography>
                  </Box>
                )}
              </Paper>
            </Grid>

            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 3, borderRadius: 3, boxShadow: 1 }}>
                <Typography variant="h6" fontWeight={700} gutterBottom>
                  Request Withdrawal
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      label="Amount"
                      value={withdrawalAmount}
                      onChange={(e) => setWithdrawalAmount(e.target.value)}
                      fullWidth
                      type="number"
                      inputProps={{ min: 0, step: 1 }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      label="Method"
                      value={withdrawalMethod}
                      onChange={(e) => setWithdrawalMethod(e.target.value)}
                      fullWidth
                      helperText="e.g. mpesa"
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      label="Payout details"
                      value={payoutDetails}
                      onChange={(e) => setPayoutDetails(e.target.value)}
                      fullWidth
                      helperText="Phone number or account info"
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      label="Optional note"
                      value={userNote}
                      onChange={(e) => setUserNote(e.target.value)}
                      fullWidth
                      multiline
                      minRows={2}
                      helperText="Add a note for the admin if needed"
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <Button
                      variant="contained"
                      size="large"
                      onClick={handleRequestWithdrawal}
                      fullWidth
                    >
                      Submit withdrawal request
                    </Button>
                    {withdrawalStatusMessage && (
                      <Typography mt={2} color="text.secondary" sx={{ minHeight: 24 }}>
                        {withdrawalStatusMessage}
                      </Typography>
                    )}
                  </Grid>
                </Grid>
              </Paper>
            </Grid>
          </Grid>

          <Box mt={4}>
            <Typography variant="h6" fontWeight={700} gutterBottom>
              Recent withdrawal requests
            </Typography>
            {walletLoading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                <CircularProgress />
              </Box>
            ) : withdrawalRequests.length === 0 ? (
              <Typography color="text.secondary">
                No withdrawal requests yet.
              </Typography>
            ) : (
              <TableContainer component={Paper} sx={{ mt: 2, borderRadius: 3, boxShadow: 1, overflowX: "auto" }}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700 }}>Amount</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Method</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Requested</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {withdrawalRequests.map((request) => (
                      <TableRow key={request._id} hover>
                        <TableCell>
                          {request.currency || "KES"} {request.amount?.toFixed(2)}
                        </TableCell>
                        <TableCell>{request.method}</TableCell>
                        <TableCell>{request.status}</TableCell>
                        <TableCell>{new Date(request.requestedAt).toLocaleDateString()}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
            {!walletLoading && withdrawalRequests.length === 0 && (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                No withdrawal requests yet. Successful ticket sales & bookings may contribute to your available balance.
              </Typography>
            )}
          </Box>
        </Box>
      )}

      {activeTab === "analytics" && analytics && (
        <Box mt={3}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={4}>
              <Box
                sx={{
                  p: 2,
                  borderRadius: 2,
                  bgcolor: "background.paper",
                  boxShadow: 1,
                }}
              >
                <Typography variant="h4">
                  {user.profileViews || 0}
                </Typography>
                <Typography color="text.secondary">
                  Profile Views
                </Typography>
              </Box>
            </Grid>

            <Grid item xs={12} sm={4}>
              <Box sx={{ p: 2, borderRadius: 2, boxShadow: 1 }}>
                <Typography variant="h4">
                  {user.reviewCount || 0}
                </Typography>
                <Typography color="text.secondary">
                  Reviews
                </Typography>
              </Box>
            </Grid>

            <Grid item xs={12} sm={4}>
              <Box sx={{ p: 2, borderRadius: 2, boxShadow: 1 }}>
                <Typography variant="h4">
                  {user.averageRating || 0}
                </Typography>
                <Typography color="text.secondary">
                  Avg Rating
                </Typography>
              </Box>
            </Grid>

            <Grid item xs={12} sm={3}>
                <Box sx={{ p: 2, boxShadow: 1 }}>
                  <Typography variant="h4">
                    {analytics.totalFollowers}
                  </Typography>
                  <Typography color="text.secondary">
                    Total Followers
                  </Typography>
                </Box>
              </Grid>

              <Grid item xs={12} sm={3}>
                <Box sx={{ p: 2, boxShadow: 1 }}>
                  <Typography variant="h4">
                    {analytics.emailSubscribers}
                  </Typography>
                  <Typography color="text.secondary">
                    Email Subscribers
                  </Typography>
                </Box>
              </Grid>

              <Grid item xs={12} sm={3}>
                <Box sx={{ p: 2, boxShadow: 1 }}>
                  <Typography variant="h4">
                    {analytics.unsubscribed}
                  </Typography>
                  <Typography color="text.secondary">
                    Unsubscribed
                  </Typography>
                </Box>
              </Grid>

              <Grid item xs={12} sm={3}>
                <Box sx={{ p: 2, boxShadow: 1 }}>
                  <Typography variant="h4">
                    {analytics.last30Days}
                  </Typography>
                  <Typography color="text.secondary">
                    New (30 days)
                  </Typography>
                </Box>
              </Grid>
          </Grid>

          {/* GROWTH CHART */}
          <Box mt={4} height={300}>
            <Typography variant="h6">Follower Growth</Typography>

            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={growthData}>
                <XAxis dataKey="_id" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="count" stroke="#1976d2" />
              </LineChart>
            </ResponsiveContainer>
          </Box>
        </Box>
      )}
      {activeTab === "followers" && (
        <Box mt={3}>
          <TableContainer component={Paper} sx={{ overflowX: "auto" }}>
            <Typography variant="h5" sx={{ padding: 2 }}>
              Followers ({user.followers || 0})
            </Typography>

            {followers.length === 0 && followersLoading ? (
              <CircularProgress />
            ) : followers.length > 0 ? (
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Name</TableCell>
                    <TableCell>Email</TableCell>
                    <TableCell>Followed Date</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {followers.map((f) => (
                    <TableRow key={f._id}>
                      <TableCell>{f.followerName}</TableCell>
                      <TableCell>{f.followerEmail}</TableCell>
                      <TableCell>
                        {new Date(f.createdAt).toLocaleDateString()}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <Typography sx={{ p: 2 }}>No followers yet.</Typography>
            )}
            {followers.length === 0 && !followersLoading && (
              <Paper sx={{ p: 2.5, mt: 2, borderRadius: 3, bgcolor: "background.paper", border: 1, borderColor: "divider" }} elevation={0}>
                <Typography fontWeight={700}>Your audience will appear here.</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                  Share a complete profile and active listings to give people a reason to follow your work.
                </Typography>
              </Paper>
            )}
            {followers.length < followersTotal && (
              <Box display="flex" justifyContent="center" mt={2}>
                <Button
                  variant="outlined"
                  onClick={() => loadFollowers(followersPage + 1)}
                  disabled={followersLoading}
                >
                  {followersLoading ? "Loading..." : "Load More"}
                </Button>
              </Box>
            )}
          </TableContainer>

          {/* BROADCAST SECTION */}
          <Box mt={4}>
            <Typography variant="h6">Send Broadcast Email</Typography>

            <TextField
              label="Subject"
              fullWidth
              sx={{ mt: 2 }}
              value={broadcastSubject}
              onChange={(e) => setBroadcastSubject(e.target.value)}
            />

            <TextField
              label="Message"
              fullWidth
              multiline
              rows={4}
              sx={{ mt: 2 }}
              value={broadcastMessage}
              onChange={(e) => setBroadcastMessage(e.target.value)}
            />

            <Button
              variant="contained"
              sx={{ mt: 2 }}
              onClick={handleBroadcast}
            >
              Send Broadcast
            </Button>
          </Box>
        </Box>
      )}

      {statusMessage && (
        <Typography mt={2} color="text.secondary">
          {statusMessage}
        </Typography>
      )}
      <Snackbar
        open={toast.open}
        autoHideDuration={5000}
        onClose={() => setToast((previous) => ({ ...previous, open: false }))}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert
          severity={toast.severity}
          variant="filled"
          onClose={() => setToast((previous) => ({ ...previous, open: false }))}
          sx={{ width: "100%", borderRadius: 2, boxShadow: 4 }}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Profile;
