import React, { useState, useEffect } from 'react';
import * as Sentry from '@sentry/react';
import Modal from 'react-modal';
import { BrowserRouter as Router, Route, Routes, Navigate, useNavigate } from 'react-router-dom';
import Login from './Login';
import Signup from './Signup';
import Home from './Home';
import EventPlanner from './EventPlanner';
import Category from './categories/Category';
import CategoryRouter from './categories/CategoryRouter';
import About from './About';
import FAQ from './FAQ';
import Contact from './Contact';
import ScrollToTop from './ScrollToTop';
import Header from './Header';
import Menu from './Menu';
import Footer from './Footer';
import SearchResults from './SearchResults';
import Profile from './Profile';
import UserProfile from './UserProfile';
import Events from './Events';
import Venues from './Venues';
import Performance from './Performance';
import Services from './Services';
import Notifications from './Notifications';
import { fetchProfile, logoutUser } from './services/userService';
import { fetchAdminProfile, logoutAdmin } from './services/adminService';
import PasswordResetRequest from './PasswordResetRequest';
import PasswordResetVerify from './PasswordResetVerify';
import EmailUpdateVerification from './EmailUpdateVerification';
import VerifyEmail from './VerifyEmail';
import UnsubscribePage from './UnsubscribePage';
import ChangePassword from './ChangePassword';
import DeleteAccount from './DeleteAccount';
import PrivacyPolicy from './PrivacyPolicy';
import TermsOfService from './TermsOfService';
import UserAgreement from './UserAgreement';
import ReportProblem from './ReportProblem';
import ContactSupport from './ContactSupport';
import './App.css';
import { LocationProvider } from './contexts/LocationContext';
import { CacheProvider } from './contexts/CacheContext';
import { UsersProvider } from './contexts/UsersContext';
import { TicketsProvider } from './contexts/TicketsContext';
import { NotificationProvider } from './contexts/NotificationContext';
import { EventsProvider } from './contexts/EventsContext';
import { VenuesProvider } from './contexts/VenuesContext';
import { PerformanceProvider } from './contexts/PerformanceContext';
import { ServicesProvider } from './contexts/ServicesContext';
import { useSearch, SearchProvider } from './contexts/SearchContext';
import { PlatformSettingsProvider } from './contexts/PlatformSettingsContext';
import AdminDashboard from './components/admin/AdminDashboard';
import AdminLayout from './components/admin/AdminLayout';
import Admins from './components/admin/Admins';
import AdminTasks from './components/admin/AdminTasks';
import AdminModeration from './components/admin/AdminModeration';
import EventsAdmin from './components/admin/EventsAdmin';
import UsersAdmin from './components/admin/UsersAdmin';
import VenuesAdmin from './components/admin/VenuesAdmin';
import PerformanceAdmin from './components/admin/PerformanceAdmin';
import ServicesAdmin from './components/admin/ServicesAdmin';
import AdminNotifications from './components/admin/AdminNotifications';
import AdminEmails from './components/admin/AdminEmails';
import AdminPayments from './components/admin/AdminPayments';
import AdminWithdrawals from './components/admin/AdminWithdrawals';
import AdminSettings from './components/admin/AdminSettings';
import PolicyManagement from './components/admin/PolicyManagement';
import PolicyVersionControl from './components/admin/PolicyVersionControl';
import PolicyUpdateSchedule from './components/admin/PolicyUpdateSchedule';
import PolicyComplianceReport from './components/admin/PolicyComplianceReport';
import AdminLogin from './components/admin/AdminLogin';
import AdminNavbar from './components/admin/AdminNavbar';
import PrivateRoute from './PrivateRoute';
import { decodeToken } from './utils/decodeToken';
import useOffline from './hooks/useOffline';
import { Alert } from '@mui/material';

Modal.setAppElement('#root');

function ErrorButton() {
  return (
    <button
      onClick={() => {
        // Send a log before throwing the error
        Sentry.logger.info('User triggered test error', {
          action: 'test_error_button_click',
        });
        // Send a test metric before throwing the error
        Sentry.metrics.count('test_counter', 1);
        throw new Error('This is your first error!');
      }}
    >
      Break the world
    </button>
  );
}

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem('token'));
  const [profileComplete, setProfileComplete] = useState(
    () => !localStorage.getItem('token')
  );
  const [isAdminAuthenticated, setAdminAuthenticated] = useState(!!localStorage.getItem('adminToken'));
  const [user, setUser] = useState(null);
  const [admin, setAdmin] = useState(null);
  const token = localStorage.getItem('token');
  const adminToken = localStorage.getItem('adminToken');
  const offline = useOffline();

  {offline && (
    <Alert severity="warning">
      You are offline. Some features may not work.
    </Alert>
  )}

  useEffect(() => {
    let logoutTimer;

    const loadUserProfile = async () => {
      if (token) {
        const decoded = decodeToken(token);
        const now = Date.now() / 1000; // in seconds

        if (decoded?.exp) {
          const timeout = (decoded.exp - now) * 1000; // ms
          logoutTimer = setTimeout(() => {
            handleLogout();
          }, timeout);
        }

        try {
          const profile = await fetchProfile(token);
          setUser(profile);
          setProfileComplete(Boolean(profile.profileComplete));
          localStorage.setItem('userId', profile._id);
        } catch (error) {
          console.error('Error fetching user profile:', error);
          handleLogout();
        }
      }
    };

    const loadAdminProfile = async () => {
      if (adminToken) {
        const decoded = decodeToken(adminToken);
        const now = Date.now() / 1000;

        if (decoded?.exp) {
          const timeout = (decoded.exp - now) * 1000; // ms
          logoutTimer = setTimeout(() => {
            handleAdminLogout();
          }, timeout);
        }

        try {
          const adminProfile = await fetchAdminProfile(adminToken);
          setAdmin(adminProfile);
          localStorage.setItem('adminId', adminProfile._id);
        } catch (error) {
          console.error('Error fetching admin profile:', error);
          handleAdminLogout();
        }
      }
    };

    loadUserProfile();
    loadAdminProfile();

    return () => {
      if (logoutTimer) {
        clearTimeout(logoutTimer);
      }
    };
  }, [isAuthenticated, token, isAdminAuthenticated, adminToken]);

  const handleLogout = async () => {
    try {
      await logoutUser();
      setIsAuthenticated(false);
      setProfileComplete(false);
      setUser(null);
      localStorage.removeItem('token');
      localStorage.removeItem('userId');
    } catch (error) {
      console.error('Error during user logout:', error);
    }
  };

  const handleAdminLogout = async () => {
    try {
      await logoutAdmin();
      setAdminAuthenticated(false);
      setAdmin(null);
      localStorage.removeItem('adminToken');
      localStorage.removeItem('adminId');
    } catch (error) {
      console.error('Error during admin logout:', error);
    }
  };

  return (
    <LocationProvider>
      <CacheProvider>
        <NotificationProvider userId={user?._id} token={token}>
          <UsersProvider>
            <TicketsProvider>
              <EventsProvider>
                <VenuesProvider>
                  <PerformanceProvider>
                    <ServicesProvider>
                      <SearchProvider>
                        <Router>
                          <PlatformSettingsProvider>
                          <ScrollToTop />
                          {isAdminAuthenticated ? (
                            <div className="admin-portal">
                              <AdminNavbar  admin={admin} onLogout={handleAdminLogout}  setAdminAuthenticated={setAdminAuthenticated}  setAdmin={setAdmin} />
                              <AdminLayout>
                                <Routes>
                                  <Route path="dashboard" element={<AdminDashboard />} />
                                  <Route path="admins" element={<Admins />} />
                                  <Route path="tasks" element={<AdminTasks />} />
                                  <Route path="moderation" element={<AdminModeration />} />
                                  <Route path="users" element={<UsersAdmin />} />
                                  <Route path="events" element={<EventsAdmin />} />
                                  <Route path="venues" element={<VenuesAdmin />} />
                                  <Route path="performance" element={<PerformanceAdmin />} />
                                  <Route path="services" element={<ServicesAdmin />} />
                                  <Route path="notifications" element={<AdminNotifications />} />
                                  <Route path="emails" element={<AdminEmails />} />
                                  <Route path="payments" element={<AdminPayments />} />
                                  <Route path="withdrawals" element={<AdminWithdrawals />} />
                                  <Route path="settings" element={<AdminSettings initialAdmin={admin} onAdminUpdated={setAdmin} />} />
                                  <Route path="policies" element={<PolicyManagement />} />
                                  <Route path="policies/versions" element={<PolicyVersionControl />} />
                                  <Route path="policies/schedule" element={<PolicyUpdateSchedule />} />
                                  <Route path="policies/compliance" element={<PolicyComplianceReport />} />
                                </Routes>
                              </AdminLayout>
                            </div>
                          ) : (
                            <div className="App">
                              <Header isAuthenticated={isAuthenticated} onLogout={handleLogout} user={user} />
                              <Menu isAuthenticated={isAuthenticated} />
                              <div className="content">
                                <Routes>
                                  <Route path="/tc3kb" element={<AdminLogin setAdminAuthenticated={setAdminAuthenticated} setAdmin={setAdmin} />} />
                                  <Route path="/reset" element={<PasswordResetRequest />} />
                                  <Route path="/reset-password/:token" element={<PasswordResetVerify />} />
                                  <Route path="/verify-email/:token" element={<VerifyEmail />} />
                                  <Route path="/verify-email-update/:userId/:token" element={<EmailUpdateVerification />} />
                                  <Route path="/unsubscribe/:token" element={<UnsubscribePage />} />
                                  <Route path="/login" element={<Login setIsAuthenticated={setIsAuthenticated} setUser={setUser} setProfileComplete={setProfileComplete} />} />
                                  <Route path="/signup" element={<Signup setIsAuthenticated={setIsAuthenticated} setUser={setUser} setProfileComplete={setProfileComplete} />} />
                                  <Route path="/" element={<Home />} />
                                  <Route path="/plan-event" element={<EventPlanner />} />
                                  <Route path="/about" element={<About />} />
                                  <Route path="/faq" element={<FAQ />} />
                                  <Route path="/contact" element={<Contact />} />
                                  <Route path="/privacy-policy" element={<PrivacyPolicy />} />
                                  <Route path="/terms-of-service" element={<TermsOfService />} />
                                  <Route path="/user-agreement" element={<UserAgreement />} />
                                  <Route path="/searchResults" element={<SearchResultsWrapper />} />
                                  <Route path="/profile/:id" element={<UserProfile />} />
                                  <Route path="/category" element={<Category />} />
                                  <Route path="/category/:slug" element={<CategoryRouter />} />
                                  <Route path="/category/:slug/:category" element={<CategoryRouter />} />

                                  {/* Protected routes */}
                                  <Route path="/profile/*" element={ <PrivateRoute isAuthenticated={isAuthenticated} profileComplete={profileComplete} allowIncompleteProfile> <Profile token={token} setProfileComplete={setProfileComplete} /> </PrivateRoute> } />
                                  <Route path="/events" element={ <PrivateRoute isAuthenticated={isAuthenticated} profileComplete={profileComplete}> <Events /> </PrivateRoute> } />
                                  <Route path="/venues" element={ <PrivateRoute isAuthenticated={isAuthenticated} profileComplete={profileComplete}> <Venues /> </PrivateRoute> } />
                                  <Route path="/performance" element={ <PrivateRoute isAuthenticated={isAuthenticated} profileComplete={profileComplete}> <Performance /> </PrivateRoute> } />
                                  <Route path="/services" element={ <PrivateRoute isAuthenticated={isAuthenticated} profileComplete={profileComplete}> <Services /> </PrivateRoute> } />
                                  <Route path="/notifications" element={ <PrivateRoute isAuthenticated={isAuthenticated} profileComplete={profileComplete}> <Notifications /> </PrivateRoute> } />
                                  <Route path="/change-password" element={ <PrivateRoute isAuthenticated={isAuthenticated} profileComplete={profileComplete}> <ChangePassword /> </PrivateRoute> } />
                                  <Route path="/delete-account" element={ <PrivateRoute isAuthenticated={isAuthenticated} profileComplete={profileComplete} allowIncompleteProfile> <DeleteAccount user={user} /> </PrivateRoute> } />
                                  <Route path="/report-problem" element={ <PrivateRoute isAuthenticated={isAuthenticated} profileComplete={profileComplete}> <ReportProblem /> </PrivateRoute> } />
                                  <Route path="/contact-support" element={ <PrivateRoute isAuthenticated={isAuthenticated} profileComplete={profileComplete}> <ContactSupport /> </PrivateRoute> } />
                                  <Route path="*" element={<Navigate to="/" />} />
                                </Routes>
                              </div>
                              <Footer />
                            </div>
                          )}
                          </PlatformSettingsProvider>
                        </Router>
                      </SearchProvider>
                    </ServicesProvider>
                  </PerformanceProvider>
                </VenuesProvider>
              </EventsProvider>
            </TicketsProvider>
          </UsersProvider>
        </NotificationProvider>
      </CacheProvider>
    </LocationProvider>
  );
}

function SearchResultsWrapper() {
  const navigate = useNavigate();
  const { searchResults } = useSearch();

  return (
    <SearchResults
      results={searchResults}
      onViewProfile={(id) => navigate(`/profile/${id}`)}
    />
  );
}

export default App;