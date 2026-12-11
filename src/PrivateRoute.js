import React from 'react';
import { Navigate } from 'react-router-dom';

const PrivateRoute = ({
  isAuthenticated,
  profileComplete = true,
  allowIncompleteProfile = false,
  children,
}) => {
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!allowIncompleteProfile && profileComplete !== true) {
    return <Navigate to="/profile?completeProfile=1" replace />;
  }
  return children;
};

export default PrivateRoute;
