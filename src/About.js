import React from "react";
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  Stack,
  useTheme,
} from "@mui/material";
import GroupsIcon from "@mui/icons-material/Groups";
import StorefrontIcon from "@mui/icons-material/Storefront";
import CelebrationIcon from "@mui/icons-material/Celebration";
import ConfirmationNumberIcon from "@mui/icons-material/ConfirmationNumber";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import usePageMeta from "./hooks/usePageMeta";
import missionImage from "./mission.jpg";
import bannerImage from "./FunPlug.png";

const MotionBox = motion(Box);

const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0 },
};

const About = () => {
  const navigate = useNavigate();
  const theme = useTheme();

  usePageMeta({
    title: 'About FunPlug | Event Marketplace for Kenya',
    description: 'Learn how FunPlug connects performers, vendors, venues, and event hosts in one transparent event marketplace.',
    keywords: 'FunPlug about, event marketplace, event planning platform, venue booking',
    url: typeof window !== 'undefined' ? `${window.location.origin}/about` : '',
  });

  return (
    <Box sx={{ bgcolor: "background.default" }}>
      {/* BANNER */}
      <Box
        sx={{
          height: { xs: 220, md: 300 },
          backgroundImage: `linear-gradient(
            rgba(0,0,0,0.45),
            rgba(0,0,0,0.45)
          ), url(${bannerImage})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          display: "flex",
          alignItems: "center",
        }}
      >
        <Container maxWidth="lg">
          <Typography
            variant="h3"
            fontWeight={900}
            color="common.white"
          >
            About FunPlug
          </Typography>
          <Typography
            variant="subtitle1"
            color="common.white"
            sx={{ opacity: 0.9, mt: 1 }}
          >
            Everything events, in one trusted platform
          </Typography>
        </Container>
      </Box>

      {/* ABOUT SECTION (OVERLAP) */}
      <Container
        maxWidth="lg"
        sx={{
          mt: { xs: -6, md: -8 },
          py: { xs: 6, md: 10 },
          position: "relative",
          zIndex: 2,
        }}
      >
        <Grid container spacing={6} alignItems="center">
          <Grid item xs={12} md={6}>
            <MotionBox
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <Card
                sx={{
                  p: { xs: 3, md: 4 },
                  borderRadius: 4,
                  bgcolor: "background.paper",
                  boxShadow: theme.shadows[4],
                }}
              >
                <Typography variant="h4" fontWeight={800} gutterBottom>
                  Who We Are
                </Typography>

                <Typography variant="body1" color="text.secondary" paragraph>
                  FunPlug is a digital marketplace built for the events industry.
                  We connect performers, entertainers, service providers,
                  vendors, and event hosts with clients in a transparent,
                  seamless, and efficient way.
                </Typography>

                <Typography variant="body1" color="text.secondary" paragraph>
                  From booking talent and services to selling event tickets,
                  FunPlug brings everything events into one trusted platform,
                  reducing the stress of planning unforgettable experiences.
                </Typography>

                <Stack
                  direction={{ xs: "column", sm: "row" }}
                  spacing={2}
                  mt={3}
                >
                  <Button
                    variant="contained"
                    size="large"
                    onClick={() => navigate("/signup")}
                    sx={{ borderRadius: 3, px: 4 }}
                  >
                    Get Started
                  </Button>
                  <Button
                    variant="outlined"
                    size="large"
                    onClick={() => navigate("/home")}
                    sx={{ borderRadius: 3, px: 4 }}
                  >
                    Explore FunPlug
                  </Button>
                </Stack>
              </Card>
            </MotionBox>
          </Grid>

          {/* MISSION IMAGE */}
          <Grid item xs={12} md={6}>
            <MotionBox
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <Box
                component="img"
                src={missionImage}
                alt="FunPlug mission"
                sx={{
                  width: "100%",
                  borderRadius: 4,
                  boxShadow: theme.shadows[6],
                }}
              />
            </MotionBox>
          </Grid>
        </Grid>
      </Container>

      {/* MISSION */}
      <Box sx={{ py: { xs: 6, md: 8 }, bgcolor: "background.paper" }}>
        <Container maxWidth="md">
          <MotionBox
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            textAlign="center"
          >
            <Typography variant="h4" fontWeight={700} gutterBottom>
              Our Mission
            </Typography>
            <Typography variant="body1" color="text.secondary">
              To bridge the gap between event industry stakeholders and clients
              by creating a transparent marketplace where talent, services,
              venues, and events are easily discoverable, bookable, and
              manageable.
            </Typography>
          </MotionBox>
        </Container>
      </Box>

      {/* STAKEHOLDERS */}
      <Container maxWidth="lg" sx={{ py: { xs: 6, md: 10 } }}>
        <Grid container spacing={4}>
          {[
            {
              icon: <CelebrationIcon fontSize="large" color="primary" />,
              title: "Performers & Entertainers",
              text: "Showcase your talent, manage availability, and receive direct bookings from verified clients.",
            },
            {
              icon: <StorefrontIcon fontSize="large" color="primary" />,
              title: "Vendors & Service Providers",
              text: "List your services, manage bookings, and grow your business with increased visibility.",
            },
            {
              icon: <GroupsIcon fontSize="large" color="primary" />,
              title: "Event Hosts & Clients",
              text: "Discover trusted talent, vendors, venues, and purchase tickets seamlessly.",
            },
          ].map((item, index) => (
            <Grid item xs={12} md={4} key={index}>
              <MotionBox
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.15 }}
              >
                <Card
                  sx={{
                    height: "100%",
                    borderRadius: 4,
                    bgcolor: "background.paper",
                    boxShadow: theme.shadows[3],
                  }}
                >
                  <CardContent>
                    <Box mb={2}>{item.icon}</Box>
                    <Typography variant="h6" fontWeight={600} gutterBottom>
                      {item.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {item.text}
                    </Typography>
                  </CardContent>
                </Card>
              </MotionBox>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* CTA */}
      <Box
        sx={{
          py: { xs: 6, md: 8 },
          color: (theme) =>
            theme.palette.mode === "dark" ? "#f8fafc" : "#182033",
          position: "relative",
          overflow: "hidden",
          isolation: "isolate",
          backgroundImage: (theme) =>
            theme.palette.mode === "dark"
              ? "linear-gradient(135deg, #121827 0%, #1d2638 55%, #273244 100%)"
              : "linear-gradient(135deg, #edf0f5 0%, #e6e9ef 55%, #dde2ea 100%)",
          borderTop: 1,
          borderBottom: 1,
          borderColor: "divider",
        }}
      >
        <MotionBox
          aria-hidden
          animate={{ x: [0, 36, 0], y: [0, -12, 0] }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
          sx={{
            position: "absolute",
            width: { xs: 230, md: 520 },
            height: { xs: 230, md: 520 },
            right: { xs: "-170px", md: "-150px" },
            top: { xs: "-155px", md: "-280px" },
            borderRadius: "50%",
            background:
              "radial-gradient(circle, rgba(108,99,255,.10) 0%, rgba(108,99,255,.03) 48%, transparent 72%)",
            filter: "blur(3px)",
            zIndex: -1,
          }}
        />
        <MotionBox
          aria-hidden
          animate={{ rotate: [0, 360] }}
          transition={{ duration: 90, repeat: Infinity, ease: "linear" }}
          sx={{
            position: "absolute",
            width: { xs: 260, md: 420 },
            height: { xs: 260, md: 420 },
            left: { xs: "-190px", md: "-130px" },
            bottom: { xs: "-210px", md: "-260px" },
            border: "1px solid",
            borderColor: "divider",
            borderRadius: "50%",
            zIndex: -1,
          }}
        >
          {[0, 120, 240].map((rotation) => (
            <Box
              key={rotation}
              sx={{
                position: "absolute",
                width: 8,
                height: 8,
                left: "50%",
                top: "50%",
                borderRadius: "50%",
                bgcolor: "primary.main",
                opacity: 0.6,
                transform: `rotate(${rotation}deg) translate(210px)`,
              }}
            />
          ))}
        </MotionBox>
        {[
          {
            label: "Discover talent",
            icon: <CelebrationIcon sx={{ fontSize: 18 }} />,
            left: "7%",
            top: "18%",
            delay: 0,
          },
          {
            label: "Find the venue",
            icon: <LocationOnIcon sx={{ fontSize: 18 }} />,
            right: "7%",
            top: "25%",
            delay: 1,
          },
          {
            label: "Book & celebrate",
            icon: <ConfirmationNumberIcon sx={{ fontSize: 18 }} />,
            left: "10%",
            bottom: "12%",
            delay: 2,
          },
        ].map((item) => (
          <MotionBox
            key={item.label}
            aria-hidden
            initial={{ opacity: 0, y: 10 }}
            animate={{ y: [0, -4, 0] }}
            transition={{
              duration: 7,
              delay: item.delay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            sx={{
              display: { xs: "none", md: "flex" },
              position: "absolute",
              left: item.left,
              right: item.right,
              top: item.top,
              bottom: item.bottom,
              alignItems: "center",
              gap: 0.75,
              px: 1.25,
              py: 0.9,
              borderRadius: 2,
              border: 1,
              borderColor: "divider",
              bgcolor: "background.paper",
              color: "text.primary",
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: "0.04em",
              zIndex: -1,
              boxShadow: (theme) =>
                theme.palette.mode === "dark"
                  ? "0 12px 30px rgba(0,0,0,.22)"
                  : "0 12px 30px rgba(24,32,51,.08)",
            }}
          >
            {item.icon}
            {item.label}
          </MotionBox>
        ))}
        <Container maxWidth="md" sx={{ position: "relative", zIndex: 1 }}>
          <MotionBox
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            textAlign="center"
          >
            <Box sx={{ position: "relative", display: "inline-flex", mb: 2 }}>
              <MotionBox
                animate={{ y: [0, -4, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                sx={{
                  width: 76,
                  height: 76,
                  display: "grid",
                  placeItems: "center",
                  borderRadius: "24px",
                  border: 1,
                  borderColor: "divider",
                  bgcolor: "background.paper",
                  color: "primary.main",
                  boxShadow: (theme) =>
                    theme.palette.mode === "dark"
                      ? "0 18px 45px rgba(0,0,0,.25)"
                      : "0 18px 45px rgba(24,32,51,.10)",
                }}
              >
                <ConfirmationNumberIcon sx={{ fontSize: 42, transform: "rotate(-8deg)" }} />
              </MotionBox>
            </Box>
            <Typography variant="h4" fontWeight={700} gutterBottom>
              Your Gateway to Stress-Free Events
            </Typography>
            <Typography sx={{ opacity: 0.9, mb: 4 }}>
              Whether you're planning, hosting, performing, or attending,
              FunPlug gives you clarity, trust, and convenience all in one
              place.
            </Typography>
            <Button
              variant="contained"
              size="large"
              color="primary"
              onClick={() => navigate("/signup")}
              sx={{ borderRadius: 3, px: 5 }}
            >
              Join FunPlug Today
            </Button>
          </MotionBox>
        </Container>
      </Box>
    </Box>
  );
};

export default About;
