import React from "react";
import {
  InputAdornment,
  TextField,
  Typography,
} from "@mui/material";
import { getEastAfricaCountryCode } from "../data/eastAfricaLocations";
import { getNationalPhoneNumber } from "../utils/phoneUtils";

const PhoneNumberInput = ({
  country,
  value,
  onChange,
  error,
  helperText,
  required = true,
  fullWidth = true,
  margin = "none",
  sx,
}) => {
  const countryCode = getEastAfricaCountryCode(country);
  const nationalValue = getNationalPhoneNumber(value, country);

  return (
    <TextField
      fullWidth={fullWidth}
      margin={margin}
      label="Phone Number"
      name="phone"
      value={nationalValue}
      onChange={(event) => onChange(event.target.value)}
      error={error}
      helperText={helperText}
      required={required}
      sx={sx}
      inputProps={{
        inputMode: "tel",
        autoComplete: "tel-national",
      }}
      InputProps={{
        startAdornment: countryCode ? (
          <InputAdornment position="start">
            <Typography color="text.secondary" fontWeight={600}>
              {countryCode}
            </Typography>
          </InputAdornment>
        ) : undefined,
      }}
    />
  );
};

export default PhoneNumberInput;
