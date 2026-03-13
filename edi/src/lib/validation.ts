/**
 * Validation utilities for authentication forms
 */

export type ValidationError = {
  field: string;
  message: string;
};

export type AuthFormData = {
  name?: string;
  email: string;
  password: string;
  confirmPassword?: string;
  location?: string;
};

// Email validation regex
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Password validation criteria
const PASSWORD_MIN_LENGTH = 6;
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{6,}$/;

/**
 * Validates email format
 */
export const validateEmail = (email: string): string | null => {
  if (!email.trim()) {
    return "Email is required";
  }
  if (email.length > 255) {
    return "Email is too long";
  }
  if (!EMAIL_REGEX.test(email)) {
    return "Please enter a valid email address";
  }
  return null;
};

/**
 * Validates password strength
 * - Minimum 6 characters
 * - At least one uppercase letter
 * - At least one lowercase letter
 * - At least one number
 */
export const validatePassword = (password: string): string | null => {
  if (!password) {
    return "Password is required";
  }
  if (password.length < PASSWORD_MIN_LENGTH) {
    return `Password must be at least ${PASSWORD_MIN_LENGTH} characters long`;
  }
  if (!PASSWORD_REGEX.test(password)) {
    return "Password must contain at least one uppercase letter, one lowercase letter, and one number";
  }
  return null;
};

/**
 * Validates password confirmation
 */
export const validatePasswordConfirmation = (
  password: string,
  confirmPassword: string
): string | null => {
  if (!confirmPassword) {
    return "Please confirm your password";
  }
  if (password !== confirmPassword) {
    return "Passwords do not match";
  }
  return null;
};

/**
 * Validates name/full name
 */
export const validateName = (name: string): string | null => {
  if (!name.trim()) {
    return "Full name is required";
  }
  if (name.length < 2) {
    return "Name must be at least 2 characters long";
  }
  if (name.length > 100) {
    return "Name is too long";
  }
  // Check if name contains only letters, spaces, and some common punctuation
  if (!/^[a-zA-Z\s'-]+$/.test(name)) {
    return "Name can only contain letters, spaces, and hyphens";
  }
  return null;
};

/**
 * Validates location
 */
export const validateLocation = (location: string): string | null => {
  if (!location.trim()) {
    return "Location is required";
  }
  if (location.length < 2) {
    return "Location must be at least 2 characters long";
  }
  if (location.length > 100) {
    return "Location is too long";
  }
  return null;
};

/**
 * Validates login form
 */
export const validateLoginForm = (data: AuthFormData): ValidationError[] => {
  const errors: ValidationError[] = [];

  const emailError = validateEmail(data.email);
  if (emailError) {
    errors.push({ field: "email", message: emailError });
  }

  const passwordError = validatePassword(data.password);
  if (passwordError) {
    errors.push({ field: "password", message: passwordError });
  }

  return errors;
};

/**
 * Validates signup form
 */
export const validateSignupForm = (
  data: AuthFormData & { confirmPassword: string }
): ValidationError[] => {
  const errors: ValidationError[] = [];

  const nameError = validateName(data.name || "");
  if (nameError) {
    errors.push({ field: "name", message: nameError });
  }

  const emailError = validateEmail(data.email);
  if (emailError) {
    errors.push({ field: "email", message: emailError });
  }

  const passwordError = validatePassword(data.password);
  if (passwordError) {
    errors.push({ field: "password", message: passwordError });
  }

  const confirmError = validatePasswordConfirmation(
    data.password,
    data.confirmPassword
  );
  if (confirmError) {
    errors.push({ field: "confirmPassword", message: confirmError });
  }

  if (data.location) {
    const locationError = validateLocation(data.location);
    if (locationError) {
      errors.push({ field: "location", message: locationError });
    }
  }

  return errors;
};

/**
 * Get error message for a specific field
 */
export const getFieldError = (
  errors: ValidationError[],
  field: string
): string | null => {
  return errors.find((e) => e.field === field)?.message || null;
};

/**
 * Check if form has any errors
 */
export const hasErrors = (errors: ValidationError[]): boolean => {
  return errors.length > 0;
};
