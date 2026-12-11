import React, { useEffect, useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { Box, CircularProgress } from "@mui/material";

import AdminSidebar from "./AdminSidebar";
import { fetchAdminProfile, logoutAdmin } from "../../services/adminService";

const AdminLayout = ({ children }) => {
  const navigate = useNavigate();

  const [adminProfile, setAdminProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const init = async () => {
      try {
        const token = localStorage.getItem("adminToken");

        if (!token) {
          navigate("/admin");
          return;
        }

        const profile = await fetchAdminProfile();
        setAdminProfile(profile);
      } catch (err) {
        console.error("Profile load failed:", err.message);
        logoutAdmin();
        navigate("/admin");
      } finally {
        setLoading(false);
      }
    };

    init();
  }, [navigate]);

  if (loading) {
    return (
      <Box sx={{ minHeight: "100vh", display: "flex", justifyContent: "center", alignItems: "center" }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!adminProfile) return null;

  return (
    <Box sx={{ display: "flex", minHeight: { xs: "calc(100vh - 56px)", sm: "calc(100vh - 64px)" }, minWidth: 0 }}>
      <AdminSidebar adminProfile={adminProfile} />

      <Box
        component="main"
        sx={{
          flex: 1,
          minWidth: 0,
          minHeight: { xs: "calc(100vh - 56px)", sm: "calc(100vh - 64px)" },
          pt: { xs: 6, sm: 7, md: 0 },
          overflowX: "hidden",
          bgcolor: "background.default",
          background: (theme) => theme.palette.mode === "dark"
            ? "linear-gradient(135deg, rgba(108,99,255,0.12), transparent 38%), linear-gradient(180deg, #0b1020 0%, #10182a 100%)"
            : "linear-gradient(135deg, rgba(108,99,255,0.08), transparent 38%), linear-gradient(180deg, #f7f8fc 0%, #eef1f8 100%)",
          transition: "background 180ms ease",
          "& .MuiGrid-item": { minWidth: 0 },
          "& .MuiFormControl-root": { maxWidth: "100%" },
          "& .MuiTableContainer-root": { maxWidth: "100%", overflowX: "auto" },
          "& .MuiTypography-h4": {
            color: "text.primary",
            fontSize: { xs: "1.5rem", sm: "1.75rem" },
            fontWeight: 700,
            lineHeight: 1.25,
            letterSpacing: "-0.02em",
          },
          "& .MuiTypography-h5": {
            color: "text.primary",
            fontSize: { xs: "1.25rem", sm: "1.5rem" },
            fontWeight: 700,
            lineHeight: 1.3,
          },
          "& .MuiTypography-h6": {
            color: "text.primary",
            fontSize: { xs: "1.0625rem", sm: "1.125rem" },
            fontWeight: 700,
            lineHeight: 1.4,
          },
        }}
      >
        {children || <Outlet context={{ adminProfile }} />}
      </Box>
    </Box>
  );
};

export default AdminLayout;