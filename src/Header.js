import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  AppBar,
  Toolbar,
  Box,
  Typography,
  Button,
  IconButton,
  Avatar,
  Menu,
  MenuItem,
  Tooltip,
  Skeleton,
  useMediaQuery,
} from "@mui/material";
import LogoutIcon from "@mui/icons-material/Logout";
import SettingsIcon from "@mui/icons-material/Settings";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import LightModeIcon from "@mui/icons-material/LightMode";

import { useThemeMode } from "./theme/ThemeContext";
import { usePlatformSettings } from "./contexts/PlatformSettingsContext";
import { getAvatarUrl } from "./utils/avatar";
import funplugIcon from "./funplug-icon.png";

const Header = ({ isAuthenticated, user, onLogout }) => {
  const navigate = useNavigate();
  const isMobile = useMediaQuery("(max-width:768px)");
  const { mode, toggleTheme } = useThemeMode();
  const { settings } = usePlatformSettings();

  const [anchorEl, setAnchorEl] = useState(null);
  const [mobileMenu, setMobileMenu] = useState(null);

  const avatarSrc = useMemo(() => {
    if (!user?.avatar) return null;
    return getAvatarUrl(user);
  }, [user]);

  const navigateAndScroll = (path) => {
    navigate(path);
    window.scrollTo({ top: 0, behavior: "smooth" });
    setAnchorEl(null);
    setMobileMenu(null);
  };

  const handleLogout = () => {
    onLogout();
    setAnchorEl(null);
    setMobileMenu(null);
    navigate("/login");
  };

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        bgcolor: (theme) => theme.palette.mode === "dark" ? "rgba(18,26,45,0.82)" : "rgba(255,255,255,0.86)",
        color: "text.primary",
        backdropFilter: "blur(18px)",
        borderBottom: 1,
        borderColor: "divider",
      }}
    >
      <Toolbar
        sx={{
          justifyContent: "space-between",
          minHeight: { xs: 62, sm: 70 },
          px: { xs: 1, sm: 2 },
          gap: { xs: 0.5, sm: 1 },
          flexWrap: "nowrap",
        }}
      >
        {/* LOGO */}
        <Box
          onClick={() => navigate("/")}
          sx={{
            display: "flex",
            alignItems: "center",
            cursor: "pointer",
            gap: { xs: 0.5, sm: 1 },
            flexShrink: 0,
            whiteSpace: "nowrap",
          }}
        >
          <Box
            component="img"
            src={funplugIcon}
            alt={`${settings.brandName} logo`}
            sx={{
              width: { xs: 34, sm: 40 },
              height: { xs: 34, sm: 40 },
              backgroundSize: "contain",
              backgroundRepeat: "no-repeat",
              backgroundPosition: "center",
            }}
          />
          <Typography
            variant="h6"
            fontWeight={800}
            sx={{
              fontSize: { xs: "1.125rem", sm: "1.25rem" },
              maxWidth: { xs: 120, sm: 240 },
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {settings.brandName}
          </Typography>
        </Box>

        {/* RIGHT */}
        {!isAuthenticated ? (
          <Box
            display="flex"
            alignItems="center"
            gap={{ xs: 0, sm: 0.5 }}
            sx={{ flexShrink: 0, whiteSpace: "nowrap" }}
          >
            <Button
              onClick={() => navigate("/login")}
              sx={{ minWidth: 0, px: { xs: 0.75, sm: 2 }, fontSize: { xs: "0.875rem", sm: "0.9375rem" } }}
            >
              Login
            </Button>
            {settings.allowRegistration && (
              <Button
                variant="contained"
                onClick={() => navigate("/signup")}
                sx={{ minWidth: 0, px: { xs: 1, sm: 2 }, fontSize: { xs: "0.875rem", sm: "0.9375rem" } }}
              >
                Signup
              </Button>
            )}
          </Box>
        ) : (
          <Box display="flex" alignItems="center" gap={{ xs: 0.5, sm: 1 }} sx={{ flexShrink: 0 }}>
            {/* THEME TOGGLE */}
            <Tooltip title={mode === "dark" ? "Switch to light mode" : "Switch to dark mode"}>
              <IconButton
                onClick={toggleTheme}
                aria-label={mode === "dark" ? "Switch to light mode" : "Switch to dark mode"}
                sx={{ p: { xs: 0.5, sm: 1 } }}
              >
                {mode === "dark" ? <LightModeIcon /> : <DarkModeIcon />}
              </IconButton>
            </Tooltip>

            {/* MOBILE */}
            {isMobile ? (
              <>
                <IconButton
                  aria-label="Open account menu"
                  onClick={(e) => setMobileMenu(e.currentTarget)}
                >
                  {avatarSrc ? (
                    <Avatar
                      key={avatarSrc || "no-avatar"}
                      src={avatarSrc}
                      alt={user?.username}
                      sx={{ width: 36, height: 36 }}
                    />
                  ) : (
                    <Skeleton
                      variant="circular"
                      width={36}
                      height={36}
                    />
                  )}
                  <SettingsIcon sx={{ ml: 0.5 }} />
                </IconButton>

                <Menu
                  anchorEl={mobileMenu}
                  open={Boolean(mobileMenu)}
                  onClose={() => setMobileMenu(null)}
                >
                  <MenuItem onClick={() => navigateAndScroll("/contact-support")}>
                    Contact Support
                  </MenuItem>
                  <MenuItem onClick={() => navigateAndScroll("/change-password")}>
                    Change Password
                  </MenuItem>
                  <MenuItem onClick={() => navigateAndScroll("/delete-account")}>
                    Delete Account
                  </MenuItem>
                  <MenuItem onClick={handleLogout}>
                    <LogoutIcon sx={{ mr: 1 }} /> Logout
                  </MenuItem>
                </Menu>
              </>
            ) : (
              <>
                {/* DESKTOP */}
                <Tooltip title="Account settings">
                  <IconButton onClick={(e) => setAnchorEl(e.currentTarget)}>
                    {avatarSrc ? (
                      <Avatar
                        key={avatarSrc || "no-avatar"}
                        src={avatarSrc}
                        alt={user?.username}
                        sx={{ width: 36, height: 36 }}
                      />
                    ) : (
                      <Skeleton
                        variant="circular"
                        width={36}
                        height={36}
                      />
                    )}
                    <SettingsIcon sx={{ ml: 0.5 }} />
                  </IconButton>
                </Tooltip>

                <Menu
                  anchorEl={anchorEl}
                  open={Boolean(anchorEl)}
                  onClose={() => setAnchorEl(null)}
                >
                  <MenuItem onClick={() => navigateAndScroll("/report-problem")}>
                    Report Problem
                  </MenuItem>
                  <MenuItem onClick={() => navigateAndScroll("/contact-support")}>
                    Contact Support
                  </MenuItem>
                  <MenuItem onClick={() => navigateAndScroll("/change-password")}>
                    Change Password
                  </MenuItem>
                  <MenuItem onClick={() => navigateAndScroll("/delete-account")}>
                    Delete Account
                  </MenuItem>
                  <MenuItem onClick={() => navigateAndScroll("/privacy-policy")}>
                    Privacy Policy
                  </MenuItem>
                  <MenuItem onClick={handleLogout}>
                    <LogoutIcon sx={{ mr: 1 }} /> Logout
                  </MenuItem>
                </Menu>
              </>
            )}
          </Box>
        )}
      </Toolbar>
    </AppBar>
  );
};

export default Header;
