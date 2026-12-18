import React, { useMemo, useState } from "react";
import {
  Box,
  Grid,
  InputAdornment,
  MenuItem,
  Stack,
  TextField,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import {
  EAST_AFRICA_COUNTRIES,
  getEastAfricaCities,
} from "../data/eastAfricaLocations";

const LocationSelector = ({
  country,
  city,
  onChange,
  required = true,
  countryRequired = required,
  cityRequired = required,
  layout = "stack",
  countryError = false,
  cityError = false,
  countryHelperText,
  cityHelperText,
  sx,
}) => {
  const [countrySearch, setCountrySearch] = useState("");
  const [citySearch, setCitySearch] = useState("");
  const [countryMenuOpen, setCountryMenuOpen] = useState(false);
  const [cityMenuOpen, setCityMenuOpen] = useState(false);
  const cities = getEastAfricaCities(country);

  const filteredCountries = useMemo(() => {
    const query = countrySearch.trim().toLowerCase();
    if (!query) return EAST_AFRICA_COUNTRIES;
    return EAST_AFRICA_COUNTRIES.filter((countryName) =>
      countryName.toLowerCase().includes(query)
    );
  }, [countrySearch]);

  const filteredCities = useMemo(() => {
    const query = citySearch.trim().toLowerCase();
    if (!query) return cities;
    return cities.filter((cityName) =>
      cityName.toLowerCase().includes(query)
    );
  }, [cities, citySearch]);

  const stopMenuClick = (event) => {
    event.stopPropagation();
  };

  const stopMenuKeyDown = (event) => {
    event.stopPropagation();
  };

  const searchMenu = (query, setQuery, placeholder) => (
    <Box
      sx={{
        position: "sticky",
        top: 0,
        zIndex: 1,
        px: 1,
        py: 1,
        bgcolor: "background.paper",
        borderBottom: "1px solid",
        borderColor: "divider",
      }}
      onClick={stopMenuClick}
      onKeyDown={stopMenuKeyDown}
    >
      <TextField
        autoFocus
        fullWidth
        size="small"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={placeholder}
        inputProps={{
          "aria-label": placeholder,
        }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon fontSize="small" color="action" />
            </InputAdornment>
          ),
        }}
      />
    </Box>
  );

  const handleCountryChange = (event) => {
    onChange("country", event.target.value);
    onChange("city", "");
    setCitySearch("");
  };

  const handleCountryMenuClose = () => {
    setCountryMenuOpen(false);
    setCountrySearch("");
  };

  const handleCityMenuClose = () => {
    setCityMenuOpen(false);
    setCitySearch("");
  };

  const handleCityChange = (event) => {
    onChange("city", event.target.value);
  };

  const countryField = (
    <TextField
      select
      fullWidth
      label="Country"
      name="country"
      value={country || ""}
      onChange={handleCountryChange}
      required={countryRequired}
      error={countryError}
      helperText={countryHelperText}
      SelectProps={{
        open: countryMenuOpen,
        onOpen: () => setCountryMenuOpen(true),
        onClose: handleCountryMenuClose,
        MenuProps: {
          autoFocus: false,
          MenuListProps: {
            subheader: searchMenu(
              countrySearch,
              setCountrySearch,
              "Search countries"
            ),
          },
          PaperProps: {
            sx: {
              maxHeight: 360,
              minWidth: 280,
            },
          },
        },
      }}
    >
      {filteredCountries.map((countryName) => (
        <MenuItem key={countryName} value={countryName}>
          {countryName}
        </MenuItem>
      ))}
      {filteredCountries.length === 0 && (
        <MenuItem disabled>No matching countries</MenuItem>
      )}
    </TextField>
  );

  const cityField = (
    <TextField
      select
      fullWidth
      label="City"
      name="city"
      value={city || ""}
      onChange={handleCityChange}
      required={cityRequired}
      error={cityError}
      helperText={cityHelperText}
      disabled={!country || cities.length === 0}
      SelectProps={{
        open: cityMenuOpen,
        onOpen: () => setCityMenuOpen(true),
        onClose: handleCityMenuClose,
        MenuProps: {
          autoFocus: false,
          MenuListProps: {
            subheader: searchMenu(
              citySearch,
              setCitySearch,
              "Search cities"
            ),
          },
          PaperProps: {
            sx: {
              maxHeight: 360,
              minWidth: 280,
            },
          },
        },
      }}
    >
      {filteredCities.map((cityName) => (
        <MenuItem key={cityName} value={cityName}>
          {cityName}
        </MenuItem>
      ))}
      {filteredCities.length === 0 && (
        <MenuItem disabled>No matching cities</MenuItem>
      )}
    </TextField>
  );

  if (layout === "grid") {
    return (
      <Grid container spacing={2} sx={sx}>
        <Grid item xs={12} sm={6}>
          {countryField}
        </Grid>
        <Grid item xs={12} sm={6}>
          {cityField}
        </Grid>
      </Grid>
    );
  }

  return (
    <Stack spacing={2} sx={sx}>
      {countryField}
      {cityField}
    </Stack>
  );
};

export default LocationSelector;
