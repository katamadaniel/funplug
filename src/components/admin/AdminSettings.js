import React, { useEffect, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  Divider,
  FormControlLabel,
  Grid,
  Paper,
  Stack,
  Switch,
  TextField,
  Typography,
} from "@mui/material";
import PhotoCamera from "@mui/icons-material/PhotoCamera";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import SaveIcon from "@mui/icons-material/Save";
import {
  fetchAdminProfile,
  updateProfile,
  uploadAvatar,
  removeAvatar,
} from "../../services/adminService";
import { usePlatformSettings } from "../../contexts/PlatformSettingsContext";

const DEFAULT_AVATAR = "/default-avatar.png";
const MAX_AVATAR_SIZE = 5 * 1024 * 1024;
const ALLOWED_AVATAR_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];

const AdminSettings = ({ initialAdmin, onAdminUpdated }) => {
  const [admin, setAdmin] = useState(initialAdmin || null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileSaving, setProfileSaving] = useState(false);
  const [avatarSaving, setAvatarSaving] = useState(false);
  const [platformSaving, setPlatformSaving] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState("");
  const [notice, setNotice] = useState(null);
  const [formData, setFormData] = useState({
    name: initialAdmin?.name || "",
    email: initialAdmin?.email || "",
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const {
    settings,
    loading: platformLoading,
    error: platformError,
    saveSettings,
  } = usePlatformSettings();
  const [platformForm, setPlatformForm] = useState(settings);

  useEffect(() => {
    let active = true;

    const loadProfile = async () => {
      try {
        const profile = await fetchAdminProfile();
        if (active) {
          setAdmin(profile);
          setFormData((previous) => ({
            ...previous,
            name: profile.name || "",
            email: profile.email || "",
          }));
        }
      } catch (error) {
        if (active) {
          setNotice({
            severity: "error",
            message: error.message || "Unable to load your admin profile.",
          });
        }
      } finally {
        if (active) setProfileLoading(false);
      }
    };

    loadProfile();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    setPlatformForm(settings);
  }, [settings]);

  useEffect(() => {
    if (!selectedFile) {
      setAvatarPreview(admin?.avatar?.url || "");
      return undefined;
    }

    const preview = URL.createObjectURL(selectedFile);
    setAvatarPreview(preview);
    return () => URL.revokeObjectURL(preview);
  }, [selectedFile, admin?.avatar?.url]);

  const setUpdatedAdmin = (updatedAdmin) => {
    setAdmin(updatedAdmin);
    onAdminUpdated?.(updatedAdmin);
    setFormData((previous) => ({
      ...previous,
      name: updatedAdmin.name || "",
      email: updatedAdmin.email || "",
    }));
  };

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
  };

  const handleSaveProfile = async (event) => {
    event.preventDefault();
    setNotice(null);

    if (formData.newPassword && formData.newPassword !== formData.confirmPassword) {
      setNotice({ severity: "error", message: "The new passwords do not match." });
      return;
    }

    const profileUpdate = {
      name: formData.name.trim(),
      email: formData.email.trim().toLowerCase(),
    };
    if (formData.newPassword) {
      profileUpdate.currentPassword = formData.currentPassword;
      profileUpdate.newPassword = formData.newPassword;
    }

    setProfileSaving(true);
    try {
      const result = await updateProfile(profileUpdate);
      const updatedAdmin = result.admin || await fetchAdminProfile();
      setUpdatedAdmin(updatedAdmin);
      setFormData((previous) => ({
        ...previous,
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      }));
      setNotice({ severity: "success", message: "Account settings saved." });
    } catch (error) {
      setNotice({
        severity: "error",
        message: error.message || "Unable to save account settings.",
      });
    } finally {
      setProfileSaving(false);
    }
  };

  const handleAvatarChange = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!ALLOWED_AVATAR_TYPES.includes(file.type)) {
      setSelectedFile(null);
      setNotice({ severity: "error", message: "Choose a JPG, PNG, WEBP, or AVIF image." });
      return;
    }
    if (file.size > MAX_AVATAR_SIZE) {
      setSelectedFile(null);
      setNotice({ severity: "error", message: "Avatar images must be 5 MB or smaller." });
      return;
    }

    setNotice(null);
    setSelectedFile(file);
  };

  const handleUploadAvatar = async () => {
    if (!selectedFile) return;

    setAvatarSaving(true);
    setNotice(null);
    try {
      const result = await uploadAvatar(selectedFile);
      const updatedAdmin = result.admin || await fetchAdminProfile();
      setUpdatedAdmin(updatedAdmin);
      setSelectedFile(null);
      setNotice({ severity: "success", message: "Avatar updated." });
    } catch (error) {
      setNotice({
        severity: "error",
        message: error.message || "Unable to upload the avatar.",
      });
    } finally {
      setAvatarSaving(false);
    }
  };

  const handleRemoveAvatar = async () => {
    if (selectedFile) {
      setSelectedFile(null);
      setNotice({ severity: "info", message: "The selected image was cleared." });
      return;
    }
    if (!admin?.avatar?.url || !window.confirm("Remove your profile avatar?")) return;

    setAvatarSaving(true);
    setNotice(null);
    try {
      const result = await removeAvatar();
      const updatedAdmin = result.admin || await fetchAdminProfile();
      setUpdatedAdmin(updatedAdmin);
      setNotice({ severity: "success", message: "Avatar removed." });
    } catch (error) {
      setNotice({
        severity: "error",
        message: error.message || "Unable to remove the avatar.",
      });
    } finally {
      setAvatarSaving(false);
    }
  };

  const handlePlatformChange = (event) => {
    const { name, value, checked, type } = event.target;
    setPlatformForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSavePlatformSettings = async (event) => {
    event.preventDefault();
    setNotice(null);
    setPlatformSaving(true);
    try {
      await saveSettings({
        brandName: platformForm.brandName.trim(),
        supportEmail: platformForm.supportEmail.trim().toLowerCase(),
        supportPhone: platformForm.supportPhone.trim(),
        allowRegistration: platformForm.allowRegistration,
      });
      setNotice({ severity: "success", message: "Platform settings saved." });
    } catch (error) {
      setNotice({
        severity: "error",
        message: error.message || "Unable to save platform settings.",
      });
    } finally {
      setPlatformSaving(false);
    }
  };

  const isSuperAdmin = admin?.role === "SUPER_ADMIN";

  return (
    <Box sx={{ maxWidth: 1100, mx: "auto", p: { xs: 2, md: 4 } }}>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Admin Settings
        </Typography>
        <Typography color="text.secondary">
          Manage your admin account and platform-wide preferences.
        </Typography>
      </Box>

      {notice && (
        <Alert severity={notice.severity} sx={{ mb: 3 }} onClose={() => setNotice(null)}>
          {notice.message}
        </Alert>
      )}
      {platformError && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          Platform settings could not be loaded: {platformError}
        </Alert>
      )}

      <Paper component="form" onSubmit={handleSaveProfile} variant="outlined" sx={{ p: { xs: 2, sm: 3 }, mb: 3 }}>
        <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems={{ xs: "flex-start", sm: "center" }} spacing={1} sx={{ mb: 2 }}>
          <Box>
            <Typography variant="h6">Admin account</Typography>
            <Typography variant="body2" color="text.secondary">
              Update your name, email, password, and profile image.
            </Typography>
          </Box>
          {admin?.role && <Chip label={admin.role.replace(/_/g, " ")} color="primary" variant="outlined" />}
        </Stack>

        <Grid container spacing={3}>
          <Grid item xs={12} md={8}>
            <TextField
              fullWidth
              required
              label="Name"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              inputProps={{ maxLength: 50 }}
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              required
              type="email"
              label="Email address"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              sx={{ mb: 2 }}
            />
            <Divider sx={{ my: 1.5 }} />
            <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 1 }}>
              Change password
            </Typography>
            <TextField
              fullWidth
              type="password"
              label="Current password"
              name="currentPassword"
              value={formData.currentPassword}
              onChange={handleInputChange}
              autoComplete="current-password"
              sx={{ mb: 2 }}
            />
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  type="password"
                  label="New password"
                  name="newPassword"
                  value={formData.newPassword}
                  onChange={handleInputChange}
                  inputProps={{ minLength: 8 }}
                  autoComplete="new-password"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  type="password"
                  label="Confirm new password"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  autoComplete="new-password"
                />
              </Grid>
            </Grid>
          </Grid>

          <Grid item xs={12} md={4}>
            <Paper variant="outlined" sx={{ p: 2, height: "100%" }}>
              <Stack alignItems="center" spacing={1.5}>
                <Typography variant="subtitle1" fontWeight={600}>Profile image</Typography>
                <Avatar
                  src={avatarPreview || DEFAULT_AVATAR}
                  alt={`${admin?.name || "Admin"} avatar`}
                  sx={{ width: 104, height: 104 }}
                />
                <Button component="label" variant="outlined" startIcon={<PhotoCamera />} disabled={avatarSaving}>
                  Choose image
                  <input
                    hidden
                    type="file"
                    accept={ALLOWED_AVATAR_TYPES.join(",")}
                    onChange={handleAvatarChange}
                  />
                </Button>
                <Typography variant="caption" color="text.secondary" textAlign="center">
                  JPG, PNG, WEBP, or AVIF. Maximum size: 5 MB.
                </Typography>
                {selectedFile && (
                  <Button
                    variant="contained"
                    onClick={handleUploadAvatar}
                    disabled={avatarSaving}
                  >
                    {avatarSaving ? "Uploading…" : "Upload image"}
                  </Button>
                )}
                <Button
                  color="error"
                  startIcon={<DeleteOutlineIcon />}
                  onClick={handleRemoveAvatar}
                  disabled={avatarSaving || (!selectedFile && !admin?.avatar?.url)}
                >
                  {selectedFile ? "Clear selection" : "Remove avatar"}
                </Button>
              </Stack>
            </Paper>
          </Grid>
        </Grid>

        <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 3 }}>
          <Button
            type="submit"
            variant="contained"
            startIcon={<SaveIcon />}
            disabled={profileLoading || profileSaving}
          >
            {profileSaving ? "Saving…" : "Save account"}
          </Button>
        </Box>
      </Paper>

      <Paper component="form" onSubmit={handleSavePlatformSettings} variant="outlined" sx={{ p: { xs: 2, sm: 3 } }}>
        <Box sx={{ mb: 2 }}>
          <Typography variant="h6">Platform controls</Typography>
          <Typography variant="body2" color="text.secondary">
            Manage the public platform identity and registration availability.
          </Typography>
        </Box>

        {!isSuperAdmin && (
          <Alert severity="info" sx={{ mb: 2 }}>
            Platform-wide settings can only be changed by a super admin.
          </Alert>
        )}

        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              required
              label="Platform name"
              name="brandName"
              value={platformForm.brandName || ""}
              onChange={handlePlatformChange}
              inputProps={{ maxLength: 60 }}
              disabled={!isSuperAdmin || platformLoading || platformSaving}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              type="email"
              label="Support email"
              name="supportEmail"
              value={platformForm.supportEmail || ""}
              onChange={handlePlatformChange}
              disabled={!isSuperAdmin || platformLoading || platformSaving}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Support phone"
              name="supportPhone"
              value={platformForm.supportPhone || ""}
              onChange={handlePlatformChange}
              inputProps={{ maxLength: 32 }}
              disabled={!isSuperAdmin || platformLoading || platformSaving}
            />
          </Grid>
          <Grid item xs={12}>
            <FormControlLabel
              control={
                <Switch
                  name="allowRegistration"
                  checked={Boolean(platformForm.allowRegistration)}
                  onChange={handlePlatformChange}
                  disabled={!isSuperAdmin || platformLoading || platformSaving}
                />
              }
              label="Allow new user registrations"
            />
            <Typography variant="body2" color="text.secondary">
              When disabled, the signup option is hidden and the server rejects new registration requests.
            </Typography>
          </Grid>
        </Grid>

        {isSuperAdmin && (
          <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 3 }}>
            <Button
              type="submit"
              variant="contained"
              startIcon={<SaveIcon />}
              disabled={platformLoading || platformSaving}
            >
              {platformSaving ? "Saving…" : "Save platform settings"}
            </Button>
          </Box>
        )}
      </Paper>
    </Box>
  );
};

export default AdminSettings;
