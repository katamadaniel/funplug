import { getEastAfricaCountryCode } from "../data/eastAfricaLocations";

const digitsOnly = (value) => String(value || "").replace(/\D/g, "");

export const getNationalPhoneNumber = (value, country) => {
  const countryCode = getEastAfricaCountryCode(country);
  const digits = digitsOnly(value);
  if (!countryCode) return digits;

  const codeDigits = digitsOnly(countryCode);
  if (digits.startsWith(codeDigits)) {
    return digits.slice(codeDigits.length);
  }

  return digits;
};

export const normalizePhoneNumber = (value, country) => {
  const countryCode = getEastAfricaCountryCode(country);
  let digits = digitsOnly(value);

  if (!countryCode) {
    return digits ? `+${digits}` : "";
  }

  const codeDigits = digitsOnly(countryCode);
  if (digits.startsWith(codeDigits)) {
    digits = digits.slice(codeDigits.length);
  } else if (digits.startsWith("0")) {
    digits = digits.slice(1);
  }

  return digits ? `${countryCode}${digits}` : "";
};

export const isValidPhoneNumber = (value, country) => {
  const normalized = normalizePhoneNumber(value, country);
  const digits = digitsOnly(normalized);
  return digits.length >= 8 && digits.length <= 15;
};
