import React, { useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { Users, AlertCircle, CheckCircle } from "lucide-react";
import {
  validateLoginForm,
  validateSignupForm,
  getFieldError,
  hasErrors,
  ValidationError,
} from "../lib/validation";

export type AuthMode = "login" | "signup";

export type AuthModalProps = {
  isOpen: boolean;
  onClose: () => void;
  mode: AuthMode;
  onModeChange: (mode: AuthMode) => void;
  onLogin: (email: string, password: string) => Promise<void>;
  onSignup: (
    name: string,
    email: string,
    password: string,
    location: string
  ) => Promise<void>;
};

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  mode,
  onModeChange,
  onLogin,
  onSignup,
}) => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    location: "",
  });

  const [errors, setErrors] = useState<ValidationError[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [id]: value,
    }));
    // Clear error for this field when user starts typing
    setErrors((prevErrors) =>
      prevErrors.filter((err) => err.field !== id)
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate form
    let validationErrors: ValidationError[] = [];
    if (mode === "login") {
      validationErrors = validateLoginForm({
        email: formData.email,
        password: formData.password,
      });
    } else {
      validationErrors = validateSignupForm({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        confirmPassword: formData.confirmPassword,
        location: formData.location,
      });
    }

    if (hasErrors(validationErrors)) {
      setErrors(validationErrors);
      return;
    }

    setIsLoading(true);
    try {
      if (mode === "login") {
        await onLogin(formData.email, formData.password);
      } else {
        await onSignup(
          formData.name,
          formData.email,
          formData.password,
          formData.location || "Koramangala, Bangalore"
        );
      }

      // Reset form on successful submission
      setFormData({
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
        location: "",
      });
      setErrors([]);
      onClose();
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "An error occurred";
      setErrors([
        {
          field: "general",
          message: errorMessage,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleMode = () => {
    onModeChange(mode === "login" ? "signup" : "login");
    setFormData({
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
      location: "",
    });
    setErrors([]);
  };

  const generalError = errors.find((err) => err.field === "general");
  const emailError = getFieldError(errors, "email");
  const passwordError = getFieldError(errors, "password");
  const nameError = getFieldError(errors, "name");
  const confirmPasswordError = getFieldError(errors, "confirmPassword");
  const locationError = getFieldError(errors, "location");

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Users className="h-5 w-5 text-blue-600" />
            {mode === "login" ? "Welcome Back!" : "Join BulkBuy"}
          </DialogTitle>
          <DialogDescription>
            {mode === "login"
              ? "Sign in to continue saving with group purchases"
              : "Create your account to start saving money with bulk buying"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          {/* General Error Alert */}
          {generalError && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex gap-2 items-start">
              <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-700">{generalError.message}</p>
            </div>
          )}

          {/* Name Field (Signup only) */}
          {mode === "signup" && (
            <div>
              <Label htmlFor="name">Full Name *</Label>
              <Input
                id="name"
                type="text"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="Enter your full name"
                className={`mt-1 ${nameError ? "border-red-500 focus:border-red-500" : ""}`}
                disabled={isLoading}
              />
              {nameError && (
                <p className="text-sm text-red-600 mt-1 flex gap-1 items-center">
                  <AlertCircle className="h-4 w-4" />
                  {nameError}
                </p>
              )}
            </div>
          )}

          {/* Email Field */}
          <div>
            <Label htmlFor="email">Email *</Label>
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={handleInputChange}
              placeholder="Enter your email"
              className={`mt-1 ${emailError ? "border-red-500 focus:border-red-500" : ""}`}
              disabled={isLoading}
            />
            {emailError && (
              <p className="text-sm text-red-600 mt-1 flex gap-1 items-center">
                <AlertCircle className="h-4 w-4" />
                {emailError}
              </p>
            )}
          </div>

          {/* Password Field */}
          <div>
            <Label htmlFor="password">Password *</Label>
            <div className="relative mt-1">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                value={formData.password}
                onChange={handleInputChange}
                placeholder="Enter your password"
                className={passwordError ? "border-red-500 focus:border-red-500" : ""}
                disabled={isLoading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-2.5 text-gray-500 hover:text-gray-700"
                tabIndex={-1}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
            {passwordError && (
              <p className="text-sm text-red-600 mt-1 flex gap-1 items-start">
                <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
                <span>{passwordError}</span>
              </p>
            )}
            {mode === "signup" && !passwordError && (
              <p className="text-xs text-gray-500 mt-1">
                Min 6 characters, uppercase, lowercase, and number required
              </p>
            )}
          </div>

          {/* Confirm Password Field (Signup only) */}
          {mode === "signup" && (
            <div>
              <Label htmlFor="confirmPassword">Confirm Password *</Label>
              <div className="relative mt-1">
                <Input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  placeholder="Confirm your password"
                  className={confirmPasswordError ? "border-red-500 focus:border-red-500" : ""}
                  disabled={isLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-2.5 text-gray-500 hover:text-gray-700"
                  tabIndex={-1}
                >
                  {showConfirmPassword ? "Hide" : "Show"}
                </button>
              </div>
              {confirmPasswordError && (
                <p className="text-sm text-red-600 mt-1 flex gap-1 items-center">
                  <AlertCircle className="h-4 w-4" />
                  {confirmPasswordError}
                </p>
              )}
            </div>
          )}

          {/* Location Field (Signup only) */}
          {mode === "signup" && (
            <div>
              <Label htmlFor="location">Location (optional)</Label>
              <Input
                id="location"
                type="text"
                value={formData.location}
                onChange={handleInputChange}
                placeholder="e.g., Koramangala, Bangalore"
                className={`mt-1 ${locationError ? "border-red-500 focus:border-red-500" : ""}`}
                disabled={isLoading}
              />
              {locationError && (
                <p className="text-sm text-red-600 mt-1 flex gap-1 items-center">
                  <AlertCircle className="h-4 w-4" />
                  {locationError}
                </p>
              )}
            </div>
          )}

          {/* Toggle Mode Link */}
          <div className="text-center pt-2">
            <button
              type="button"
              onClick={toggleMode}
              className="text-sm text-blue-600 hover:text-blue-700 font-medium"
              disabled={isLoading}
            >
              {mode === "login"
                ? "Don't have an account? Sign up"
                : "Already have an account? Login"}
            </button>
          </div>

          {/* Submit and Cancel Buttons */}
          <DialogFooter className="pt-4 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600"
              disabled={isLoading}
            >
              {isLoading
                ? mode === "login"
                  ? "Logging in..."
                  : "Creating account..."
                : mode === "login"
                  ? "Login"
                  : "Sign Up"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
