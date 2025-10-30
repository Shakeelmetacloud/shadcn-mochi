"use client";

import { useState } from "react";
import { useAuthContext } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { buildAppError, extractMessage } from "@/lib/error-utils";

export const useAuth = () => {
  const { requestLoginCode, verifyCode, signup, logout, user, token, loading } =
    useAuthContext();
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSignup = async (email: string) => {
    try {
      setSubmitting(true);
      setError(null);
      await signup(email);
      toast.success("Sign-up request sent");
      return true;
    } catch (err: any) {
      const message = extractMessage(err, "Unable to sign up");
      setError(message);
      toast.error(message);
      throw buildAppError(message, err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogin = async (email: string) => {
    try {
      setSubmitting(true);
      setError(null);
      await requestLoginCode(email);
      toast.success("Magic link code sent");
      return true;
    } catch (err: any) {
      const message = extractMessage(err, "Unable to request login code");
      setError(message);
      toast.error(message);
      throw buildAppError(message, err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerify = async (code: string) => {
    try {
      setSubmitting(true);
      setError(null);
      await verifyCode({ code });
      toast.success("Logged in");
      return true;
    } catch (err: any) {
      const message = extractMessage(err, "Invalid code");
      setError(message);
      toast.error(message);
      throw buildAppError(message, err);
    } finally {
      setSubmitting(false);
    }
  };

  return {
    handleSignup,
    handleLogin,
    handleVerify,
    logout,
    user,
    token,
    loading,
    error,
    submitting
  };
};
