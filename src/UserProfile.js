import React, { useCallback, useEffect, useState, useRef } from "react";
import axios from "axios";
import { useParams } from "react-router-dom";
import usePageMeta from "./hooks/usePageMeta";
import {
  Box,
  Avatar,
  Typography,
  Button,
  Grid,
  Tabs,
  Tab,
  Card,
  CardMedia,
  CardContent,
  CardActions,
  Chip,
  Collapse,
  IconButton,
  Divider,
  TextField,
  Rating,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Paper,
  Stack,
  Alert,
  CircularProgress,
} from "@mui/material";
import VerifiedIcon from "@mui/icons-material/Verified";
import ShareIcon from "@mui/icons-material/Share";
import LanguageIcon from "@mui/icons-material/Language";
import InstagramIcon from "@mui/icons-material/Instagram";
import TwitterIcon from "@mui/icons-material/Twitter";
import FacebookIcon from "@mui/icons-material/Facebook";
import LinkedInIcon from "@mui/icons-material/LinkedIn";

import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import { getAvatarUrl } from "./utils/avatar";

import ListingDetailsModal from "./ListingDetailsModal";
import TicketPurchase from "./TicketPurchase";
import VenueBookingFormModal from "./VenueBookingFormModal";
import PerformanceBookingFormModal from "./PerformanceBookingFormModal";
import ServiceBookingFormModal from "./ServiceBookingFormModal";
import { followUser } from "./services/followService";

const API_URL = process.env.REACT_APP_API_URL;

const UserProfile = () => {
  const { id } = useParams();
  const contentRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [isFollowOpen, setIsFollowOpen] = useState(false);
  const [followName, setFollowName] = useState("");
  const [followEmail, setFollowEmail] = useState("");
  const [followersCount, setFollowersCount] = useState(0);
  const [followMessage, setFollowMessage] = useState("");
  const [averageRating, setAverageRating] = useState(0);
  const [reviewCount, setReviewCount] = useState(0);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [reviewsError, setReviewsError] = useState("");
  const [reviewEligibility, setReviewEligibility] = useState("idle");
  const [eligibilityLoading, setEligibilityLoading] = useState(false);
 
  const [user, setUser] = useState(null);

  const [events, setEvents] = useState([]);
  const [venues, setVenues] = useState([]);
  const [performances, setPerformances] = useState([]);
  const [services, setServices] = useState([]);

  const [tabIndex, setTabIndex] = useState(0);
  const [showBiography, setShowBiography] = useState(false);
  const [showPastEvents, setShowPastEvents] = useState(false);

  const [selectedEvent, setSelectedEvent] = useState(null);
  const [isEventModalOpen, setEventModalOpen] = useState(false);
  const [isTicketModalOpen, setTicketModalOpen] = useState(false);

  const [selectedVenue, setSelectedVenue] = useState(null);
  const [isVenueModalOpen, setVenueModalOpen] = useState(false);
  const [isVenueBookingOpen, setVenueBookingOpen] = useState(false);

  const [selectedPerformance, setSelectedPerformance] = useState(null);
  const [isPerformanceModalOpen, setPerformanceModalOpen] = useState(false);
  const [isPerformanceBookingOpen, setPerformanceBookingOpen] = useState(false);

  const [selectedService, setSelectedService] = useState(null);
  const [isServiceModalOpen, setServiceModalOpen] = useState(false);
  const [isServiceBookingOpen, setServiceBookingOpen] = useState(false);

  usePageMeta({
    title: user ? `${user.username || user.name} | FunPlug Creator Profile` : 'FunPlug Creator Profile',
    description: user
      ? `Explore ${user.username || user.name}'s FunPlug profile to book events, services, venues, and talent.`
      : 'Discover creator profiles on FunPlug for event talent, services, and venue partners.',
    keywords: 'FunPlug profile, creator profile, event talent, vendor profile, user search',
    url: typeof window !== 'undefined' ? window.location.href : '',
  });

  // Reviews
  const [reviews, setReviews] = useState([]);
  const [reviewerName, setReviewerName] = useState("");
  const [reviewText, setReviewText] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewError, setReviewError] = useState(null);
  const [reviewNotice, setReviewNotice] = useState("");

  const fetchReviews = useCallback(async (isCurrent = () => true) => {
    setReviewsLoading(true);
    setReviewsError("");
    try {
      const res = await axios.get(`${API_URL}/api/reviews/user/${id}`);
      if (!isCurrent()) return;
      setReviews(Array.isArray(res.data.reviews) ? res.data.reviews : []);
      setAverageRating(res.data.averageRating || 0);
      setReviewCount(res.data.reviewCount || 0);
    } catch (err) {
      if (!isCurrent()) return;
      console.error("Error fetching profile reviews:", err);
      setReviews([]);
      setAverageRating(0);
      setReviewCount(0);
      setReviewsError("Approved reviews could not be loaded. Please try again.");
    } finally {
      if (isCurrent()) setReviewsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    let cancelled = false;
    const fetchProfile = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await axios.get(`${API_URL}/api/search/user/${id}`);
        if (cancelled) return;

        const payload = res.data || {};
        if (!payload.user) {
          setError("User not found");
          setLoading(false);
          return;
        }
        setUser(payload.user);
        setFollowersCount(payload.user.followersCount || 0);
        setAverageRating(payload.user.averageRating || 0);
        setReviewCount(payload.user.reviewCount || 0);
        setEvents(Array.isArray(payload.events) ? payload.events : []);
        setVenues(Array.isArray(payload.venues) ? payload.venues : []);
        setPerformances(Array.isArray(payload.performances) ? payload.performances : []);
        setServices(Array.isArray(payload.services) ? payload.services : []);
      } catch (err) {
        console.error("Error fetching user profile:", err);
        setError(err?.response?.data?.message || "Failed to fetch profile");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchProfile();

    return () => {
      cancelled = true;
    };
  }, [id]);

  useEffect(() => {
    setReviewEligibility("idle");
    setReviewError(null);
    setReviewNotice("");
    setReviews([]);
    setReviewCount(0);
    setAverageRating(0);
    setTabIndex(window.location.hash === "#reviews" ? 1 : 0);
    setReviewsError("");
  }, [id]);

  useEffect(() => {
    let cancelled = false;
    fetchReviews(() => !cancelled);
    return () => {
      cancelled = true;
    };
  }, [fetchReviews]);

useEffect(() => {
  const visitorId =
    localStorage.getItem("visitorId") ||
    crypto.randomUUID();

  localStorage.setItem("visitorId", visitorId);

  axios.post(`${API_URL}/api/users/profile-view/${id}`, {
    visitorId
  });
}, [id]);

useEffect(() => {
    if (tabIndex !== 1 && contentRef.current) {
      contentRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [tabIndex]);

  useEffect(() => {
    if (tabIndex === 1 && window.location.hash === "#reviews") {
      document.getElementById("reviews")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [tabIndex]);

  // Helpers
  const now = new Date();
  const upcomingEvents = events.filter((e) => new Date(e.date) >= now).sort((a,b)=> new Date(b.createdAt)-new Date(a.createdAt));
  const pastEvents = events.filter((e) => new Date(e.date) < now).sort((a,b)=> new Date(b.createdAt)-new Date(a.createdAt));

  // Sort ascending for other lists (earliest/lowest first)
  const sortedVenues = [...venues].sort((a,b)=> new Date(a.createdAt) - new Date(b.createdAt));
  const sortedPerformances = [...performances].sort((a,b)=> new Date(a.createdAt) - new Date(b.createdAt));
  const sortedServices = [...services].sort((a,b)=> new Date(a.createdAt) - new Date(b.createdAt));

  // Tab labels dynamic based on availability
  const tabs = [
    { key: "profile", label: "Profile", show: true },
    { key: "reviews", label: `Reviews (${reviewCount})`, show: true },
    { key: "events", label: `Events (${events.length})`, show: events.length > 0 },
    { key: "venues", label: `Venues (${venues.length})`, show: venues.length > 0 },
    { key: "performances", label: `Rate Cards (${performances.length})`, show: performances.length > 0 },
    { key: "services", label: `Services (${services.length})`, show: services.length > 0 },
  ].filter(t => t.show);
  const selectedTab = tabs[tabIndex]?.key;

  // Actions
  const handleTabChange = (e, newValue) => {
    setTabIndex(newValue);
    const hash = tabs[newValue]?.key === "reviews" ? "#reviews" : "";
    window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}${hash}`);
  };

  const handleShareProfile = async () => {
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error("Clipboard access is unavailable.");
      }
      await navigator.clipboard.writeText(window.location.href);
      setFollowMessage("Profile link copied.");
    } catch {
      setFollowMessage("Unable to copy the profile link.");
    }
  };

  const checkReviewEligibility = async () => {
    if (!email.trim() && !phone.trim()) {
      setReviewError("Enter the email or phone number used for your booking.");
      return;
    }

    setEligibilityLoading(true);
    setReviewError(null);
    setReviewNotice("");
    try {
      const response = await axios.post(`${API_URL}/api/reviews/eligibility`, {
        userId: id,
        email,
        phone,
      });
      setReviewEligibility(
        response.data.alreadyReviewed
          ? "alreadyReviewed"
          : response.data.eligible
            ? "eligible"
            : "ineligible"
      );
    } catch (err) {
      setReviewEligibility("idle");
      setReviewError(err?.response?.data?.message || "Unable to check review eligibility. Please try again.");
    } finally {
      setEligibilityLoading(false);
    }
  };

  const handleFollowSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await followUser(user._id, {
        name: followName,
        email: followEmail,
      });

      // use backend count instead of guessing
      if (res?.followersCount !== undefined) {
        setFollowersCount(res.followersCount);
      } else {
        setFollowersCount((prev) => prev + 1);
      }

      setFollowName("");
      setFollowEmail("");
      setIsFollowOpen(false);

      setFollowMessage(res?.message || "Successfully followed!");
    } catch (err) {
      setFollowMessage("Subscription failed. Please try again.");
    }
  };

  const submitReview = async (e) => {
    e.preventDefault();

    if (reviewEligibility !== "eligible") {
      setReviewError("Check your booking eligibility before submitting a review.");
      return;
    }

    if (!reviewText.trim()) {
      setReviewError("Review text is required");
      return;
    }

    if (!Number.isInteger(reviewRating) || reviewRating < 1 || reviewRating > 5) {
      setReviewError("Rating must be between 1 and 5");
      return;
    }

    if (reviewText.trim().length < 10) {
      setReviewError("Review must be at least 10 characters");
      return;
    }

    if (reviewText.length > 1000) {
      setReviewError("Review must not exceed 1000 characters");
      return;
    }

    setReviewLoading(true);
    setReviewError(null);

    try {
      const response = await axios.post(`${API_URL}/api/reviews`, {
        userId: id,
        rating: reviewRating,
        text: reviewText.trim(),

        name: reviewerName,
        email,
        phone,
      });

      setReviewError(null);
      setReviewText("");
      setReviewerName("");
      setReviewRating(5);
      setReviewEligibility("submitted");
      setReviewNotice(response?.data?.message || "Review submitted and awaiting admin approval.");
    } catch (err) {
      const errorMsg = err?.response?.data?.message || 
        "Failed to submit review. You can only review after attending this event or booking.";
      setReviewError(errorMsg);
    } finally {
      setReviewLoading(false);
    }
  };

  // Item click handlers open modals and pass selected item
  const openEvent = (ev) => { setSelectedEvent(ev); setEventModalOpen(true); };
  const openTicket = (ev) => { setSelectedEvent(ev); setEventModalOpen(false); setTicketModalOpen(true); };
  const openVenue = (v) => { setSelectedVenue(v); setVenueModalOpen(true); };
  const openVenueBook = (v) => { setSelectedVenue(v); setVenueModalOpen(false); setVenueBookingOpen(true); };
  const openPerformance = (p) => { setSelectedPerformance(p); setPerformanceModalOpen(true); };
  const openPerfBook = (p) => { setSelectedPerformance(p); setPerformanceModalOpen(false); setPerformanceBookingOpen(true); };
  const openService = (s) => { setSelectedService(s); setServiceModalOpen(true); };
  const openServiceBook = (s) => { setSelectedService(s); setServiceModalOpen(false); setServiceBookingOpen(true); };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="240px">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  if (!user) {
    return <Alert severity="info">User not found</Alert>;
  }

  return (
    <Box sx={{ maxWidth: 1100, mx: "auto", px: 2, pt: 2 }}>
      {/* Profile summary */}
      <Paper
        ref={contentRef}
        elevation={3}
        sx={{
          p: 2,
          mb: 2,
          display: "flex",
          gap: 2,
          alignItems: "center",
          flexDirection: { xs: "column", sm: "row" },
        }}
      >
        <Avatar
          src={getAvatarUrl(user)}
          alt={user.username}
          sx={{ width: { xs: 80, md: 120 }, height: { xs: 80, md: 120 } }}
        />
        <Box flex={1} minWidth={0}>
          <Stack direction="row" justifyContent="space-between" alignItems="flex-start" flexWrap="wrap" spacing={1}>
            <Box minWidth={0}>
              <Stack direction="row" alignItems="center" spacing={1}>
                <Typography variant="h5" noWrap>
                  {user.username}
                </Typography>

                {(user.accountVerified || user.verificationStatus === 'verified') && (
                  <VerifiedIcon
                    fontSize="small"
                    color="primary"
                    titleAccess="Verified profile"
                  />
                )}
              </Stack>
              <Stack direction="row" spacing={1} alignItems="center">
                <Rating value={averageRating} precision={0.5} readOnly size="small" />
                <Typography variant="body2" color="text.secondary">
                  ({reviewCount} {reviewCount === 1 ? "review" : "reviews"})
                </Typography>
              </Stack>
              <Typography variant="body2" color="text.secondary" noWrap>
                {[user.category, user.location?.city, user.location?.country]
                  .filter(Boolean)
                  .join(" · ")}
              </Typography>
              <Typography variant="body1" color="text.secondary">
                {followersCount} Followers
              </Typography>
              <Box>
                      {/* FOLLOW FORM */}
                {isFollowOpen && (
                  <Box component="form" onSubmit={handleFollowSubmit} sx={{ mb: 3 }}>
                    <Stack spacing={2}>
                      <TextField
                        label="Your Name"
                        value={followName}
                        onChange={(e) => setFollowName(e.target.value)}
                        fullWidth
                        required
                      />
                      <TextField
                        label="Your Email"
                        value={followEmail}
                        onChange={(e) => setFollowEmail(e.target.value)}
                        fullWidth
                        required
                      />

                      <Button type="submit" variant="contained">
                        Subscribe
                      </Button>
                    </Stack>

                    <Divider sx={{ mt: 3 }} />
                  </Box>
                )}
              </Box>
              <Box mt={1} display="flex" gap={1} flexWrap="wrap">
                <Chip label={`${events.length} Events`} size="small" />
                <Chip label={`${venues.length} Venues`} size="small" />
                <Chip label={`${performances.length} Rate Cards`} size="small" />
                <Chip label={`${services.length} Services`} size="small" />
              </Box>
            </Box>

            <Box>
              <Button
                variant="outlined"
                size="small"
                onClick={() => {
                  setFollowMessage("");
                  setIsFollowOpen(!isFollowOpen);
                }}
              >
                {isFollowOpen ? "Cancel" : "Follow"}
              </Button>
              <Button
                size="small"
                startIcon={<ShareIcon />}
                onClick={handleShareProfile}
              >
                Share
              </Button>
            </Box>
            
          </Stack>
          {followMessage && (
            <Alert severity={followMessage.includes("failed") || followMessage.includes("Unable") ? "error" : "success"} sx={{ mt: 1 }}>
              {followMessage}
            </Alert>
          )}

          {/* Biography & small intro in header */}
          {user.shortIntro && (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              {user.shortIntro}
            </Typography>
          )}
          <Stack direction="row" spacing={1} mt={1}>
            {user.website && (
              <IconButton href={user.website} target="_blank" rel="noopener noreferrer" aria-label="Website">
                <LanguageIcon />
              </IconButton>
            )}
            {user.socialLinks?.instagram && (
              <IconButton href={user.socialLinks.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                <InstagramIcon />
              </IconButton>
            )}
            {user.socialLinks?.twitter && (
              <IconButton href={user.socialLinks.twitter} target="_blank" rel="noopener noreferrer" aria-label="Twitter">
                <TwitterIcon />
              </IconButton>
            )}
            {user.socialLinks?.facebook && (
              <IconButton href={user.socialLinks.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook">
                <FacebookIcon />
              </IconButton>
            )}
            {user.socialLinks?.linkedin && (
              <IconButton href={user.socialLinks.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
                <LinkedInIcon />
              </IconButton>
            )}
          </Stack>
        </Box>
      </Paper>

      {/* Tabs */}
      <Paper elevation={1} sx={{ mb: 2 }}>
        <Tabs
          value={tabIndex}
          onChange={handleTabChange}
          variant="scrollable"
          scrollButtons="auto"
          allowScrollButtonsMobile
        >
          {tabs.map((t, i) => (
            <Tab key={t.key} label={t.label} />
          ))}
        </Tabs>
      </Paper>

      {/* Tab panels */}
      <Box>
        {/* PROFILE TAB */}
        {selectedTab === "profile" && (
          <Box>
            <Grid container spacing={2}>
              <Grid item xs={12} md={8}>
                <Paper sx={{ p: 2 }}>
                  <Typography variant="h6">Profile</Typography>

                  {/* Biography (collapsible) */}
                  {user.biography && (
                    <Box sx={{ mt: 1 }}>
                      <Stack direction="row" justifyContent="space-between" alignItems="center">
                        <Typography variant="subtitle1">Biography</Typography>
                        <IconButton size="small" onClick={() => setShowBiography(v => !v)}>
                          {showBiography ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                        </IconButton>
                      </Stack>
                      <Collapse in={showBiography}>
                        <Typography variant="body2" sx={{ mt: 1 }}>{user.biography}</Typography>
                      </Collapse>
                    </Box>
                  )}
                </Paper>

              </Grid>

              <Grid item xs={12} md={4}>
                {/* Sidebar: contact / quick info */}
                <Paper sx={{ p: 2 }}>
                  <Divider sx={{ my: 2 }} />
                  <Typography variant="subtitle2">Location</Typography>
                  <Typography variant="body2">
                    {user.location?.city || ""}{user.location?.country ? `, ${user.location.country}` : ""}
                  </Typography>
                  <Divider sx={{ my: 2 }} />
                  <Stack direction="row" spacing={1}>
                    {user.phone && <Button variant="outlined" size="small" href={`tel:${user.phone}`}>Call</Button>}
                  </Stack>
                </Paper>
              </Grid>
            </Grid>
          </Box>
        )}

        {/* REVIEWS TAB */}
        {selectedTab === "reviews" && (
          <Paper id="reviews" sx={{ p: { xs: 2, sm: 3 }, scrollMarginTop: 16 }}>
            <Stack spacing={1}>
              <Typography variant="h6">Client reviews</Typography>
              <Stack direction="row" spacing={1} alignItems="center">
                <Rating value={averageRating} precision={0.5} readOnly />
                <Typography variant="body2" color="text.secondary">
                  {averageRating.toFixed(1)} ({reviewCount} {reviewCount === 1 ? "review" : "reviews"})
                </Typography>
              </Stack>
            </Stack>

            {reviewEligibility !== "submitted" ? (
              <Box component="form" onSubmit={submitReview} sx={{ mt: 3 }}>
                <Stack spacing={2}>
                  <Typography variant="body2" color="text.secondary">
                    Reviews are available to clients with a completed, paid booking after its review reminder has been sent.
                  </Typography>
                  <TextField
                    label="Your name"
                    value={reviewerName}
                    onChange={(event) => setReviewerName(event.target.value)}
                    fullWidth
                    disabled={reviewEligibility === "eligible"}
                  />
                  <TextField
                    label="Booking email"
                    type="email"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      setReviewEligibility("idle");
                      setReviewError(null);
                    }}
                    fullWidth
                    disabled={reviewEligibility === "eligible"}
                    helperText="Use the email or phone number from your booking."
                  />
                  <TextField
                    label="Booking phone"
                    value={phone}
                    onChange={(event) => {
                      setPhone(event.target.value);
                      setReviewEligibility("idle");
                      setReviewError(null);
                    }}
                    fullWidth
                    disabled={reviewEligibility === "eligible"}
                  />

                  {reviewEligibility !== "eligible" && (
                    <Button
                      type="button"
                      variant="outlined"
                      onClick={checkReviewEligibility}
                      disabled={eligibilityLoading}
                    >
                      {eligibilityLoading ? "Checking booking..." : "Check booking eligibility"}
                    </Button>
                  )}

                  {reviewEligibility === "ineligible" && (
                    <Alert severity="info">
                      We couldn't find a completed booking with a sent review reminder for these details.
                    </Alert>
                  )}
                  {reviewEligibility === "alreadyReviewed" && (
                    <Alert severity="info">
                      A review for this profile has already been submitted with these booking details.
                    </Alert>
                  )}
                  {reviewNotice && <Alert severity="success">{reviewNotice}</Alert>}
                  {reviewError && <Alert severity="error">{reviewError}</Alert>}

                  {reviewEligibility === "eligible" && (
                    <>
                      <TextField
                        label="Your review"
                        multiline
                        minRows={4}
                        value={reviewText}
                        onChange={(event) => setReviewText(event.target.value)}
                        inputProps={{ maxLength: 1000 }}
                        helperText={`${reviewText.trim().length}/1000 characters; minimum 10.`}
                        required
                      />
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Rating
                          value={reviewRating}
                          onChange={(event, value) => setReviewRating(value)}
                          aria-label="Your rating"
                        />
                        <Typography variant="body2" color="text.secondary">
                          Select 1–5 stars
                        </Typography>
                      </Stack>
                      <Button type="submit" variant="contained" disabled={reviewLoading}>
                        {reviewLoading ? "Submitting review..." : "Submit review"}
                      </Button>
                    </>
                  )}
                </Stack>
              </Box>
            ) : (
              <Alert severity="success" sx={{ mt: 2 }}>{reviewNotice}</Alert>
            )}

            <Divider sx={{ my: 3 }} />
            {reviewsError && <Alert severity="error" sx={{ mb: 2 }}>{reviewsError}</Alert>}
            {reviewsLoading ? (
              <Box display="flex" justifyContent="center" py={3}><CircularProgress size={28} /></Box>
            ) : reviewsError ? null : reviews.length === 0 ? (
              <Typography color="text.secondary">No approved reviews yet.</Typography>
            ) : (
              <List disablePadding>
                {reviews.map((review) => (
                  <ListItem key={review._id} alignItems="flex-start" divider>
                    <ListItemAvatar>
                      <Avatar>{review.authorName?.charAt(0) || "U"}</Avatar>
                    </ListItemAvatar>
                    <ListItemText
                      primary={
                        <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 0, sm: 1 }} alignItems={{ xs: "flex-start", sm: "center" }}>
                          <Typography variant="subtitle2">{review.authorName || "Verified client"}</Typography>
                          <Rating value={review.rating} readOnly size="small" />
                          <Typography variant="caption" color="text.secondary">
                            {new Date(review.createdAt).toLocaleDateString()}
                          </Typography>
                        </Stack>
                      }
                      secondary={review.text}
                      secondaryTypographyProps={{ sx: { mt: 0.5, whiteSpace: "pre-wrap", overflowWrap: "anywhere" } }}
                    />
                  </ListItem>
                ))}
              </List>
            )}
          </Paper>
        )}

        {/* EVENTS TAB */}
        {selectedTab === "events" && (
          <Box>
            <Stack spacing={2}>
              <Typography variant="h6">Upcoming Events</Typography>
              {upcomingEvents.length === 0 && <Typography>No upcoming events.</Typography>}
              <Grid container spacing={2}>
                {upcomingEvents.map(ev => (
                  <Grid item xs={12} sm={6} md={4} key={ev._id}>
                    <Card>
                      {ev.image && <CardMedia component="img" height="160" image={ev.image} alt={ev.title} />}
                      <CardContent>
                        <Typography variant="subtitle1">{ev.title}</Typography>
                        <Typography variant="body2" color="text.secondary" noWrap>{ev.description}</Typography>
                        <Typography variant="caption" display="block" sx={{ mt: 1 }}>
                          {new Date(ev.date).toLocaleDateString()} • {ev.startTime}
                        </Typography>
                      </CardContent>
                      <CardActions>
                        <Button size="small" onClick={() => openEvent(ev)}>Details</Button>
                        <Button size="small" onClick={() => openTicket(ev)}>Buy Ticket</Button>
                      </CardActions>
                    </Card>
                  </Grid>
                ))}
              </Grid>

              <Box>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography variant="h6">Past Events</Typography>
                  <IconButton onClick={() => setShowPastEvents(s => !s)}>
                    {showPastEvents ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                  </IconButton>
                </Stack>
                <Collapse in={showPastEvents}>
                  <Grid container spacing={2} sx={{ mt: 1 }}>
                    {pastEvents.length === 0 && <Typography>No past events.</Typography>}
                    {pastEvents.map(ev => (
                      <Grid item xs={12} sm={6} md={4} key={ev._id}>
                        <Card>
                          {ev.image && <CardMedia component="img" height="140" image={ev.image} alt={ev.title} />}
                          <CardContent>
                            <Typography variant="subtitle1">{ev.title}</Typography>
                            <Typography variant="body2" color="text.secondary" noWrap>{ev.description}</Typography>
                            <Typography variant="caption" display="block" sx={{ mt: 1 }}>
                              {new Date(ev.date).toLocaleDateString()}
                            </Typography>
                          </CardContent>
                        </Card>
                      </Grid>
                    ))}
                  </Grid>
                </Collapse>
              </Box>
            </Stack>
          </Box>
        )}

        {/* VENUES TAB */}
        {selectedTab === "venues" && (
          <Box>
            <Grid container spacing={2}>
              {sortedVenues.length === 0 && <Typography>No venues.</Typography>}
              {sortedVenues.map(v => (
                <Grid item xs={12} sm={6} md={4} key={v._id}>
                  <Card>
                    {v.images?.[0]?.url && <CardMedia component="img" height="140" image={v.images[0].url} alt={v.name} />}
                    <CardContent>
                      <Typography variant="subtitle1">{v.name}</Typography>
                      <Typography variant="body2" color="text.secondary" noWrap>{v.city}, {v.country}</Typography>
                      <Typography variant="body2" sx={{ mt: 1 }}>Ksh. {v.charges}/hr</Typography>
                    </CardContent>
                    <CardActions>
                      <Button size="small" onClick={() => openVenue(v)}>Explore</Button>
                      <Button size="small" onClick={() => openVenueBook(v)}>Book</Button>
                    </CardActions>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Box>
        )}

        {/* PERFORMANCES Tab */}
        {selectedTab === "performances" && (
          <Box>
            <Grid container spacing={2}>
              {sortedPerformances.length === 0 && <Typography>No rate cards.</Typography>}
              {sortedPerformances.map(p => (
                <Grid item xs={12} sm={6} md={4} key={p._id}>
                  <Card>
                    {p.images?.[0]?.url && <CardMedia component="img" height="140" image={p.images[0].url} alt={p.name} />}
                    <CardContent>
                      <Typography variant="subtitle1">{p.name}</Typography>
                      <Typography variant="body2" color="text.secondary" noWrap>{p.artType}</Typography>
                      <Typography variant="body2" sx={{ mt: 1 }}>Ksh. {p.charges}</Typography>
                    </CardContent>
                    <CardActions>
                      <Button size="small" onClick={() => openPerformance(p)}>View</Button>
                      <Button size="small" onClick={() => openPerfBook(p)}>Book</Button>
                    </CardActions>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Box>
        )}

        {/* SERVICES Tab */}
        {selectedTab === "services" && (
          <Box>
            <Grid container spacing={2}>
              {sortedServices.length === 0 && <Typography>No services.</Typography>}
              {sortedServices.map(s => (
                <Grid item xs={12} sm={6} md={4} key={s._id}>
                  <Card>
                    {s.images?.[0]?.url && <CardMedia component="img" height="140" image={s.images[0].url} alt={s.serviceType} />}
                    <CardContent>
                      <Typography variant="subtitle1">{s.serviceType}</Typography>
                      <Typography variant="body2" color="text.secondary" noWrap>{s.city}, {s.country}</Typography>
                      <Typography variant="body2" sx={{ mt: 1 }}>Ksh. {s.charges}</Typography>
                    </CardContent>
                    <CardActions>
                      <Button size="small" onClick={() => openService(s)}>View</Button>
                      <Button size="small" onClick={() => openServiceBook(s)}>Book</Button>
                    </CardActions>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Box>
        )}
      </Box>

      {/* Modals */}
      {isEventModalOpen && selectedEvent && (
        <ListingDetailsModal
          open={isEventModalOpen}
          type="event"
          data={selectedEvent}
          onClose={() => { setEventModalOpen(false); setSelectedEvent(null); }}
          onAction={() => { setEventModalOpen(false); setTicketModalOpen(true); }}
        />
      )}

      {isTicketModalOpen && selectedEvent && (
        <TicketPurchase
          event={selectedEvent}
          open={isTicketModalOpen}
          onClose={() => { setSelectedEvent(null); setTicketModalOpen(false); }}
        />
      )}

      {isVenueModalOpen && selectedVenue && (
        <ListingDetailsModal
          open={!!selectedVenue}
          type="venue"
          data={selectedVenue}
          onClose={() => setSelectedVenue(null)}
          onAction={() => { setVenueModalOpen(false); setVenueBookingOpen(true); }}
        />
      )}

      {isVenueBookingOpen && selectedVenue && (
        <VenueBookingFormModal
          venue={selectedVenue}
          open={isVenueBookingOpen}
          onClose={() => { setVenueModalOpen(false); setVenueBookingOpen(false); setSelectedVenue(null); }}
        />
      )}

      {isPerformanceModalOpen && selectedPerformance && (
        <ListingDetailsModal
          open={!!selectedPerformance}
          type="performance"
          data={selectedPerformance}
          onClose={() => setSelectedPerformance(null)}
          onAction={() => { setPerformanceModalOpen(false); setPerformanceBookingOpen(true); }}
        />
      )}

      {isPerformanceBookingOpen && selectedPerformance && (
        <PerformanceBookingFormModal
          performance={selectedPerformance}
          open={isPerformanceBookingOpen}
          onClose={() => { setPerformanceModalOpen(false); setPerformanceBookingOpen(false); setSelectedPerformance(null); }}
        />
      )}

      {isServiceModalOpen && selectedService && (
        <ListingDetailsModal
          open={!!selectedService}
          type="service"
          data={selectedService}
          onClose={() => setSelectedService(null)}
          onAction={() => { setServiceModalOpen(false); setServiceBookingOpen(true); }}
        />
      )}

      {isServiceBookingOpen && selectedService && (
        <ServiceBookingFormModal
          service={selectedService}
          open={isServiceBookingOpen}
          onClose={() => { setServiceModalOpen(false); setServiceBookingOpen(false); setSelectedService(null); }}
        />
      )}
    </Box>
  );
};

export default UserProfile;
