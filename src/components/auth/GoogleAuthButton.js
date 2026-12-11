import React from "react";
import { Box } from "@mui/material";
import { GoogleLogin, GoogleOAuthProvider } from "@react-oauth/google";

const clientId = process.env.REACT_APP_GOOGLE_CLIENT_ID;

const GoogleAuthButton = ({ onCredential, disabled = false }) => {
  if (!clientId) return null;

  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "center",
        pointerEvents: disabled ? "none" : "auto",
        opacity: disabled ? 0.6 : 1,
        width: "100%",
      }}
      aria-disabled={disabled}
    >
      <GoogleOAuthProvider clientId={clientId}>
        <GoogleLogin
          onSuccess={(response) => onCredential(response.credential)}
          onError={() => onCredential(null)}
          theme="outline"
          size="large"
          shape="rectangular"
          text="continue_with"
          width="320"
        />
      </GoogleOAuthProvider>
    </Box>
  );
};

export default GoogleAuthButton;
