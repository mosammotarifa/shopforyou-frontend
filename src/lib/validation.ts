export function normalizeBangladeshPhone(rawPhone: string): string {
  return rawPhone.replace(/[\s-]+/g, "").trim();
}

export function validateBangladeshPhone(rawPhone: string): {
  valid: boolean;
  normalized: string;
  error?: string;
} {
  const normalized = normalizeBangladeshPhone(rawPhone);

  if (!normalized) {
    return {
      valid: false,
      normalized,
      error: "Please enter a Bangladesh phone number.",
    };
  }

  if (!/^\d+$/.test(normalized)) {
    return {
      valid: false,
      normalized,
      error: "Phone number must contain only digits (e.g. 01712345678).",
    };
  }

  if (!normalized.startsWith("01")) {
    return {
      valid: false,
      normalized,
      error: "Phone number must start with 01 (e.g. 01712345678).",
    };
  }

  if (normalized[2] === "1" || normalized[2] === "2") {
    return {
      valid: false,
      normalized,
      error: "Digit after 01 cannot be 1 or 2 (for example use 013–019).",
    };
  }

  if (!/^01[03-9]\d{8}$/.test(normalized)) {
    return {
      valid: false,
      normalized,
      error:
        "Phone number must have 9 digits after 01 (11 digits total, e.g. 01712345678).",
    };
  }

  return { valid: true, normalized };
}
