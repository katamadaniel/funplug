import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import PrivateRoute from './PrivateRoute';

const renderProtectedRoute = ({ isAuthenticated, profileComplete }) => render(
  <MemoryRouter initialEntries={['/events']}>
    <Routes>
      <Route
        path="/events"
        element={
          <PrivateRoute
            isAuthenticated={isAuthenticated}
            profileComplete={profileComplete}
          >
            <div>Protected events</div>
          </PrivateRoute>
        }
      />
      <Route path="/profile" element={<div>Complete your profile</div>} />
      <Route path="/login" element={<div>Sign in</div>} />
    </Routes>
  </MemoryRouter>
);

describe('PrivateRoute', () => {
  it('sends authenticated users with incomplete profiles to profile editing', () => {
    renderProtectedRoute({ isAuthenticated: true, profileComplete: false });

    expect(screen.getByText('Complete your profile')).toBeInTheDocument();
    expect(screen.queryByText('Protected events')).not.toBeInTheDocument();
  });

  it('allows authenticated users with complete profiles to continue', () => {
    renderProtectedRoute({ isAuthenticated: true, profileComplete: true });

    expect(screen.getByText('Protected events')).toBeInTheDocument();
  });

  it('sends unauthenticated users to login', () => {
    renderProtectedRoute({ isAuthenticated: false, profileComplete: false });

    expect(screen.getByText('Sign in')).toBeInTheDocument();
  });
});
