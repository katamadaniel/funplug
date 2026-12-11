import { render, screen } from '@testing-library/react';
import App from './App';
import { CustomThemeProvider } from './theme/ThemeContext';

// Mock the contexts and services
jest.mock('react-slick', () => () => null);
jest.mock('react-leaflet', () => {
  const React = require('react');
  return {
    MapContainer: ({ children }) => React.createElement('div', null, children),
    TileLayer: () => null,
    Marker: () => null,
    useMap: () => ({}),
    useMapEvents: () => ({}),
  };
});

jest.mock('./Home', () => () => null);

jest.mock('./contexts/LocationContext', () => ({
  LocationProvider: ({ children }) => <div>{children}</div>,
}));

jest.mock('./contexts/PlatformSettingsContext', () => ({
  PlatformSettingsProvider: ({ children }) => <>{children}</>,
  usePlatformSettings: () => ({
    settings: { brandName: 'FunPlug', allowRegistration: true },
  }),
}));

jest.mock('./contexts/CacheContext', () => ({
  CacheProvider: ({ children }) => <div>{children}</div>,
}));

jest.mock('./contexts/UsersContext', () => ({
  UsersProvider: ({ children }) => <div>{children}</div>,
}));

jest.mock('./contexts/TicketsContext', () => ({
  TicketsProvider: ({ children }) => <div>{children}</div>,
}));

jest.mock('./contexts/EventsContext', () => ({
  EventsProvider: ({ children }) => <div>{children}</div>,
}));

jest.mock('./contexts/VenuesContext', () => ({
  VenuesProvider: ({ children }) => <div>{children}</div>,
}));

jest.mock('./contexts/PerformanceContext', () => ({
  PerformanceProvider: ({ children }) => <div>{children}</div>,
}));

jest.mock('./contexts/ServicesContext', () => ({
  ServicesProvider: ({ children }) => <div>{children}</div>,
}));

jest.mock('./contexts/SearchContext', () => ({
  SearchProvider: ({ children }) => <div>{children}</div>,
  useSearch: () => ({})
}));

jest.mock('./contexts/NotificationContext', () => ({
  NotificationProvider: ({ children }) => <div>{children}</div>,
}));

jest.mock('./services/userService', () => ({
  fetchProfile: jest.fn(),
  logoutUser: jest.fn(),
}));

jest.mock('./services/adminService', () => ({
  fetchAdminProfile: jest.fn(),
  logoutAdmin: jest.fn(),
  fetchPublicPlatformSettings: jest.fn().mockResolvedValue({
    brandName: 'FunPlug',
    supportEmail: '',
    supportPhone: '',
    allowRegistration: true,
  }),
  updatePlatformSettings: jest.fn(),
}));

jest.mock('./hooks/useOffline', () => jest.fn(() => false));

jest.mock('./utils/decodeToken', () => jest.fn(() => ({ exp: Date.now() / 1000 + 3600 })));

test('renders FunPlug header', () => {
  render(
    <CustomThemeProvider>
      <App />
    </CustomThemeProvider>
  );
  const headerElement = screen.getByAltText('FunPlug logo');
  expect(headerElement).toBeInTheDocument();
});

test('renders login and signup buttons when not authenticated', () => {
  // Mock localStorage to simulate no authentication
  Object.defineProperty(window, 'localStorage', {
    value: {
      getItem: jest.fn(() => null),
      setItem: jest.fn(),
      removeItem: jest.fn(),
    },
    writable: true,
  });

  render(
    <CustomThemeProvider>
      <App />
    </CustomThemeProvider>
  );

  const loginButton = screen.getByText(/Login/i);
  const signupButton = screen.getByText(/Signup/i);

  expect(loginButton).toBeInTheDocument();
  expect(signupButton).toBeInTheDocument();
});
