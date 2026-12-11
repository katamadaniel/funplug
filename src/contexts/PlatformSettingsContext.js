import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  fetchPublicPlatformSettings,
  updatePlatformSettings,
} from "../services/adminService";

const DEFAULT_PLATFORM_SETTINGS = {
  brandName: "FunPlug",
  supportEmail: "",
  supportPhone: "",
  allowRegistration: true,
};

const PlatformSettingsContext = createContext({
  settings: DEFAULT_PLATFORM_SETTINGS,
  loading: true,
  error: "",
  refreshSettings: async () => {},
  saveSettings: async () => {},
});

export const usePlatformSettings = () => useContext(PlatformSettingsContext);

export const PlatformSettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState(DEFAULT_PLATFORM_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refreshSettings = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const currentSettings = await fetchPublicPlatformSettings();
      setSettings({ ...DEFAULT_PLATFORM_SETTINGS, ...currentSettings });
    } catch (requestError) {
      setError(requestError?.message || "Unable to load platform settings.");
      throw requestError;
    } finally {
      setLoading(false);
    }
  }, []);

  const saveSettings = useCallback(async (updatedSettings) => {
    const savedSettings = await updatePlatformSettings(updatedSettings);
    setSettings({ ...DEFAULT_PLATFORM_SETTINGS, ...savedSettings });
    setError("");
    return savedSettings;
  }, []);

  useEffect(() => {
    refreshSettings().catch((requestError) => {
      console.error("Platform settings load failed:", requestError);
    });
  }, [refreshSettings]);

  return (
    <PlatformSettingsContext.Provider
      value={{ settings, loading, error, refreshSettings, saveSettings }}
    >
      {children}
    </PlatformSettingsContext.Provider>
  );
};
