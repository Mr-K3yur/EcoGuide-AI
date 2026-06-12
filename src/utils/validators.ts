// ============================================================
// EcoGuide AI — Input Validation & Sanitization
// ============================================================

/**
 * Sanitize a string to prevent XSS attacks.
 * Encodes HTML entities in user-provided text.
 */
export function sanitizeString(input: string): string {
  const div = document.createElement('div');
  div.appendChild(document.createTextNode(input));
  return div.innerHTML;
}

/**
 * Sanitize an object's string values recursively
 */
export function sanitizeObject<T extends Record<string, unknown>>(obj: T): T {
  const sanitized = { ...obj };
  for (const key in sanitized) {
    const value = sanitized[key];
    if (typeof value === 'string') {
      (sanitized as Record<string, unknown>)[key] = sanitizeString(value);
    } else if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
      (sanitized as Record<string, unknown>)[key] = sanitizeObject(value as Record<string, unknown>);
    }
  }
  return sanitized;
}

/**
 * Validate that a value is a positive number within a range
 */
export function validateNumber(
  value: unknown,
  min: number = 0,
  max: number = Number.MAX_SAFE_INTEGER
): { valid: boolean; error?: string; value: number } {
  const num = Number(value);
  if (isNaN(num)) {
    return { valid: false, error: 'Must be a valid number', value: 0 };
  }
  if (num < min) {
    return { valid: false, error: `Must be at least ${min}`, value: num };
  }
  if (num > max) {
    return { valid: false, error: `Must be at most ${max}`, value: num };
  }
  return { valid: true, value: num };
}

/**
 * Validate a non-empty string
 */
export function validateString(
  value: unknown,
  minLength: number = 1,
  maxLength: number = 200
): { valid: boolean; error?: string; value: string } {
  if (typeof value !== 'string') {
    return { valid: false, error: 'Must be a text value', value: '' };
  }
  const trimmed = value.trim();
  if (trimmed.length < minLength) {
    return { valid: false, error: `Must be at least ${minLength} characters`, value: trimmed };
  }
  if (trimmed.length > maxLength) {
    return { valid: false, error: `Must be at most ${maxLength} characters`, value: trimmed };
  }
  return { valid: true, value: sanitizeString(trimmed) };
}

/**
 * Validate an enum value
 */
export function validateEnum<T extends string>(
  value: unknown,
  validValues: readonly T[]
): { valid: boolean; error?: string; value: T } {
  if (typeof value !== 'string' || !validValues.includes(value as T)) {
    return {
      valid: false,
      error: `Must be one of: ${validValues.join(', ')}`,
      value: validValues[0],
    };
  }
  return { valid: true, value: value as T };
}

/**
 * Validate user profile data from onboarding
 */
export function validateProfile(data: Record<string, unknown>): {
  valid: boolean;
  errors: Record<string, string>;
} {
  const errors: Record<string, string> = {};

  const nameResult = validateString(data.name, 1, 100);
  if (!nameResult.valid) errors.name = nameResult.error!;

  const householdResult = validateNumber(data.householdSize, 1, 20);
  if (!householdResult.valid) errors.householdSize = householdResult.error!;

  const commuteResult = validateNumber(data.dailyCommuteKm, 0, 500);
  if (!commuteResult.valid) errors.dailyCommuteKm = commuteResult.error!;

  const electricityResult = validateNumber(data.monthlyElectricityKwh, 0, 10000);
  if (!electricityResult.valid) errors.monthlyElectricityKwh = electricityResult.error!;

  const gasResult = validateNumber(data.monthlyGasM3, 0, 5000);
  if (!gasResult.valid) errors.monthlyGasM3 = gasResult.error!;

  const waterResult = validateNumber(data.monthlyWaterL, 0, 100000);
  if (!waterResult.valid) errors.monthlyWaterL = waterResult.error!;

  const purchasesResult = validateNumber(data.onlinePurchasesPerMonth, 0, 200);
  if (!purchasesResult.valid) errors.onlinePurchasesPerMonth = purchasesResult.error!;

  const fashionResult = validateNumber(data.fashionPurchasesPerMonth, 0, 100);
  if (!fashionResult.valid) errors.fashionPurchasesPerMonth = fashionResult.error!;

  const electronicsResult = validateNumber(data.electronicsPurchasesPerYear, 0, 50);
  if (!electronicsResult.valid) errors.electronicsPurchasesPerYear = electronicsResult.error!;

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Validate activity entry data
 */
export function validateActivityEntry(data: Record<string, unknown>): {
  valid: boolean;
  errors: Record<string, string>;
} {
  const errors: Record<string, string> = {};

  const categories = ['transport', 'energy', 'food', 'shopping', 'waste'] as const;
  const categoryResult = validateEnum(data.category, categories);
  if (!categoryResult.valid) errors.category = categoryResult.error!;

  const valueResult = validateNumber(data.value, 0, 100000);
  if (!valueResult.valid) errors.value = valueResult.error!;

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
