"use client";

import { FormEvent, useMemo, useState } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { ThemeToggle } from "@/components/navigation/ThemeToggle";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const EMAIL_REGEX =
  /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)*$/;

export default function SignInPage() {
  const { handleLogin, handleVerify, error, submitting, user } = useAuth();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"email" | "code">("email");

  const emailValue = email.trim();
  const codeValue = code.trim();

  const isEmailValid = useMemo(() => EMAIL_REGEX.test(emailValue), [emailValue]);
  const isCodeValid = useMemo(() => codeValue.length >= 6, [codeValue]);
  const canSubmit = step === "email" ? isEmailValid : isCodeValid;

  const requestCode = async () => {
    if (!isEmailValid) return;
    try {
      await handleLogin(emailValue);
      setStep("code");
    } catch {
      // toast already shown
    }
  };

  const verifyCode = async () => {
    if (!isCodeValid) return;
    try {
      await handleVerify(codeValue);
    } catch {
      // toast already shown
    }
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSubmit || submitting) return;
    if (step === "email") {
      await requestCode();
    } else {
      await verifyCode();
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-gradient-to-b from-background via-background to-primary/10 px-4">
      <div className="absolute right-4 top-4">
        <ThemeToggle />
      </div>
      <Card className="w-full max-w-md shadow-xl">
        <CardHeader className="space-y-3">
          <CardTitle className="text-2xl">Sign in to Mochi-OS</CardTitle>
          <CardDescription>
            {step === "email"
              ? "Enter your email to receive a secure login code."
              : `We sent a code to ${user?.email ?? emailValue}.`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={onSubmit} noValidate>
            {step === "email" ? (
              <div className="space-y-2">
                <label
                  htmlFor="signin-email"
                  className="block text-sm font-medium text-muted-foreground"
                >
                  Email address
                </label>
                <Input
                  id="signin-email"
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  autoFocus
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  aria-invalid={email.length > 0 && !isEmailValid}
                  aria-describedby="signin-email-error"
                />
                {email.length > 0 && !isEmailValid ? (
                  <p id="signin-email-error" className="text-xs text-destructive">
                    Please enter a valid email address.
                  </p>
                ) : null}
              </div>
            ) : (
              <div className="space-y-2">
                <label
                  htmlFor="signin-code"
                  className="block text-sm font-medium text-muted-foreground"
                >
                  Verification code
                </label>
                <Input
                  id="signin-code"
                  placeholder="code"
                  value={code}
                  autoComplete="one-time-code"
                  autoFocus
                  inputMode="numeric"
                  onChange={(event) => setCode(event.target.value)}
                  aria-invalid={code.length > 0 && !isCodeValid}
                  aria-describedby="signin-code-error"
                />
                {code.length > 0 && !isCodeValid ? (
                  <p id="signin-code-error" className="text-xs text-destructive">
                    Codes are at least 6 characters.
                  </p>
                ) : null}
              </div>
            )}

            {error ? <p className="text-sm text-destructive">{error}</p> : null}

            <Button
              type="submit"
              className="w-full"
              disabled={!canSubmit || submitting}
            >
              {submitting ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {step === "email" ? "Requesting..." : "Verifying..."}
                </span>
              ) : step === "email" ? (
                "Request code"
              ) : (
                "Verify code"
              )}
            </Button>

            <p className="text-center text-sm text-muted-foreground">
              New to Mochi-OS?{" "}
              <Link href="/signup" className="font-semibold text-primary">
                Create an account
              </Link>
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
