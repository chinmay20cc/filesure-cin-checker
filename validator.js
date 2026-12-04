// ==========================================
// FILESURE - CIN / LLPIN VALIDATOR
// Format validation only. Does not verify
// whether a company or LLP exists on MCA.
// ==========================================


// 1. STATE AND UNION TERRITORY CODES
const STATES = {
  AN: "Andaman & Nicobar Islands",
  AP: "Andhra Pradesh",
  AR: "Arunachal Pradesh",
  AS: "Assam",
  BR: "Bihar",
  CH: "Chandigarh",
  CT: "Chhattisgarh",
  DD: "Daman & Diu",
  DL: "Delhi",
  DN: "Dadra & Nagar Haveli",
  GA: "Goa",
  GJ: "Gujarat",
  HP: "Himachal Pradesh",
  HR: "Haryana",
  JH: "Jharkhand",
  JK: "Jammu & Kashmir",
  KA: "Karnataka",
  KL: "Kerala",
  LA: "Ladakh",
  LD: "Lakshadweep",
  MH: "Maharashtra",
  ML: "Meghalaya",
  MN: "Manipur",
  MP: "Madhya Pradesh",
  MZ: "Mizoram",
  NL: "Nagaland",
  OR: "Odisha",
  PB: "Punjab",
  PY: "Puducherry",
  RJ: "Rajasthan",
  SK: "Sikkim",
  TG: "Telangana",
  TN: "Tamil Nadu",
  TR: "Tripura",
  UP: "Uttar Pradesh",
  UR: "Uttarakhand",
  WB: "West Bengal"
};


// 2. COMPANY TYPE CODES
const TYPES = {
  PLC: "Public limited company",
  PTC: "Private limited company",
  OPC: "One Person Company",
  GOI: "Union Government company",
  SGC: "State Government company",
  FLC: "Public limited foreign company incorporated in India",
  FTC: "Private limited foreign company incorporated in India",
  ULL: "Unlimited liability public company",
  ULT: "Unlimited liability private company",
  GAP: "Guarantee and association company (public)",
  GAT: "Guarantee and association company (private)",
  NPL: "Section 8 company"
};


// 3. MAIN VALIDATION FUNCTION
export function validate(raw) {
  // Handle unexpected input safely
  if (typeof raw !== "string") {
    return bad("", ["Input must be text."]);
  }

  // Normalize input
  const id = raw.trim().toUpperCase().replace(/\s+/g, "");

  if (!id) {
    return null;
  }

  // ------------------------------------------
  // LLPIN VALIDATION
  // Expected format: AAA-1234
  // ------------------------------------------

  if (/^[A-Z]{3}-\d{4}$/.test(id)) {
    return {
      input: id,
      valid: true,
      kind: "LLP",
      listed: "No (LLPs cannot be listed)",
      state: null,
      year: null,
      type: "Limited liability partnership",
      errors: [],
      warnings: [],
      details: {
        prefix: id.slice(0, 3),
        registrationNumber: id.slice(4, 8)
      }
    };
  }

  // Detect LLPIN-like inputs and give specific errors
  if (
    /^[A-Z]{1,4}-?\d{1,5}$/.test(id) ||
    /^[A-Z]{1,4}-\d{0,5}$/.test(id)
  ) {
    return bad(id, [
      "Invalid LLPIN format. Expected 3 letters, a hyphen, and 4 digits (example: AAA-1234)."
    ]);
  }

  // ------------------------------------------
  // CIN VALIDATION
  // Expected format:
  // L/U + 5 digits + 2 letters + 4 digits
  // + 3 letters + 6 digits
  // ------------------------------------------

  if (id.length !== 21) {
    return bad(id, [
      `Invalid CIN length. Expected 21 characters, but found ${id.length}.`
    ]);
  }

  // Decode CIN segments
  const listingStatus = id[0];
  const industryCode = id.slice(1, 6);
  const stateCode = id.slice(6, 8);
  const incorporationYear = id.slice(8, 12);
  const companyType = id.slice(12, 15);
  const registrationNumber = id.slice(15, 21);

  const errors = [];
  const warnings = [];

  const currentYear = new Date().getFullYear();
  const numericYear = /^\d{4}$/.test(incorporationYear)
    ? Number(incorporationYear)
    : null;

  // ------------------------------------------
  // VALIDATE LISTING STATUS
  // ------------------------------------------

  if (!["L", "U"].includes(listingStatus)) {
    errors.push(
      `Position 1 must be L (listed) or U (unlisted). Found "${listingStatus}".`
    );
  }

  // ------------------------------------------
  // VALIDATE INDUSTRY CODE
  // ------------------------------------------

  if (!/^\d{5}$/.test(industryCode)) {
    errors.push(
      "Positions 2-6 must contain a 5-digit industry code."
    );
  }

  // ------------------------------------------
  // VALIDATE STATE CODE
  // ------------------------------------------

  const recognizedState = STATES[stateCode] || null;

  if (!recognizedState) {
    errors.push(
      `Positions 7-8 contain an unrecognised state code: "${stateCode}".`
    );
  }

  // ------------------------------------------
  // VALIDATE INCORPORATION YEAR
  // ------------------------------------------

  if (numericYear === null) {
    errors.push(
      "Positions 9-12 must contain a 4-digit incorporation year."
    );
  } else if (numericYear < 1850) {
    errors.push(
      `Incorporation year ${numericYear} is earlier than the supported range.`
    );
  } else if (numericYear > currentYear) {
    errors.push(
      `Incorporation year ${numericYear} cannot be in the future.`
    );
  }

  // ------------------------------------------
  // VALIDATE COMPANY TYPE
  // ------------------------------------------

  const recognizedType = TYPES[companyType] || null;

  if (!recognizedType) {
    errors.push(
      `Positions 13-15 contain an unrecognised company type: "${companyType}".`
    );
  }

  // ------------------------------------------
  // VALIDATE REGISTRATION NUMBER
  // ------------------------------------------

  if (!/^\d{6}$/.test(registrationNumber)) {
    errors.push(
      "Positions 16-21 must contain a 6-digit registration number."
    );
  }

  // ------------------------------------------
  // CHECK UNUSUAL COMBINATIONS
  // ------------------------------------------

  if (
    listingStatus === "L" &&
    ["PTC", "OPC", "GAT", "FTC"].includes(companyType)
  ) {
    warnings.push(
      "Listed status combined with this company type is unusual. Please double-check the CIN."
    );
  }

  // ------------------------------------------
  // BUILD RESULT
  // Preserve decoded information even when
  // some segments are invalid.
  // ------------------------------------------

  const valid = errors.length === 0;

  return {
    input: id,
    valid,
    kind: "Company",

    listed:
      listingStatus === "L"
        ? "Listed"
        : listingStatus === "U"
          ? "Unlisted"
          : "Unrecognised",

    state:
      recognizedState || `Unrecognised (${stateCode})`,

    year: numericYear,

    type:
      recognizedType || `Unrecognised (${companyType})`,

    errors,
    warnings,

    details: {
      listingStatus,
      industryCode,
      stateCode,
      incorporationYear,
      companyType,
      registrationNumber
    }
  };
}


// 4. STANDARD INVALID RESULT
function bad(input, errors) {
  return {
    input,
    valid: false,
    kind: null,
    listed: null,
    state: null,
    year: null,
    type: null,
    errors,
    warnings: [],
    details: null
  };
}