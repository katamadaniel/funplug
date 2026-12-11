import React, { useEffect } from 'react';
import { AppBar, Toolbar, Typography, Avatar, Box, Button, IconButton, Tooltip } from '@mui/material';
import LogoutIcon from '@mui/icons-material/Logout';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import LightModeIcon from '@mui/icons-material/LightMode';
import { useNavigate } from 'react-router-dom';
import { fetchAdminProfile } from '../../services/adminService';
import { useThemeMode } from '../../theme/ThemeContext';

const AdminNavbar = ({ admin, setAdminAuthenticated, setAdmin }) => {
  const navigate = useNavigate();
  const { mode, toggleTheme } = useThemeMode();

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const token = localStorage.getItem('adminToken');
        if (!token) {
          setAdminAuthenticated(false);
          navigate('/admin');
          return;
        }

        const adminData = await fetchAdminProfile();
        setAdmin(adminData);
      } catch (error) {
        console.error('Error fetching admin profile:', error);
        handleLogout();
      }
    };

    if (!admin) {
      loadProfile();
    }
  }, [admin, setAdmin, setAdminAuthenticated, navigate]);

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminId');
    setAdminAuthenticated(false);
    setAdmin(null);
    navigate('/admin');
  };

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        bgcolor: "background.paper",
        color: "text.primary",
        backdropFilter: "blur(18px)",
        borderBottom: 1,
        borderColor: "divider",
      }}
    >
      <Toolbar sx={{ minHeight: { xs: 56, sm: 64 }, px: { xs: 1, sm: 2 }, gap: { xs: 1, sm: 2 } }}>
        <Typography
          variant="h6"
          component="div"
          sx={{ flexGrow: 1, minWidth: 0, fontWeight: 700, fontSize: { xs: "1.0625rem", sm: "1.25rem" }, whiteSpace: "nowrap" }}
        >
          Admin Portal
        </Typography>

        <Box sx={{ display: 'flex', alignItems: 'center', flexShrink: 0, gap: { xs: 0.25, sm: 1 } }}>
          <Tooltip title={mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}>
            <IconButton
              onClick={toggleTheme}
              color="inherit"
              aria-label={mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              sx={{ p: { xs: 0.5, sm: 1 } }}
            >
              {mode === 'dark' ? <LightModeIcon /> : <DarkModeIcon />}
            </IconButton>
          </Tooltip>

          <Avatar
            alt={admin?.name || 'Admin'}
            src={admin?.avatar?.url || '/default-avatar.png'}
            sx={{ bgcolor: 'secondary.main', width: { xs: 32, sm: 40 }, height: { xs: 32, sm: 40 } }}
          />

          <Button
            color="inherit"
            onClick={handleLogout}
            startIcon={<LogoutIcon />}
            sx={{ px: { xs: 0.75, sm: 2 }, minWidth: 0, whiteSpace: "nowrap" }}
          >
            Logout
          </Button>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default AdminNavbar;
