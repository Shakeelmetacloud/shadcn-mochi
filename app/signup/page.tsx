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

export default function SignUpPage() {
  const { handleSignup, error, submitting } = useAuth();
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const emailValue = email.trim();
  const isEmailValid = useMemo(() => EMAIL_REGEX.test(emailValue), [emailValue]);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isEmailValid || submitting) return;
    try {
      await handleSignup(emailValue);
      setSubmitted(true);
    } catch {
      // toast already shown
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-gradient-to-b from-background via-background to-primary/10 px-4">
      <div className="absolute right-4 top-4">
        <ThemeToggle />
      </div>
      <Card className="w-full max-w-md shadow-xl">
        <CardHeader className="space-y-3">
          <CardTitle className="text-2xl">Create a Mochi-OS account</CardTitle>
          <CardDescription>
            We will send a confirmation email with next steps.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {submitted ? (
            <div className="rounded-3xl border border-primary/40 bg-primary/10 p-4 text-sm text-primary shadow-inner">
              Check your inbox at <span className="font-medium">{emailValue}</span>. You can
              now sign in with your email.
            </div>
          ) : (
            <form className="space-y-4" noValidate onSubmit={onSubmit}>
              <div className="space-y-2">
                <label
                  htmlFor="signup-email"
                  className="block text-sm font-medium text-muted-foreground"
                >
                  Email address
                </label>
                <Input
                  id="signup-email"
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  autoFocus
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  aria-invalid={email.length > 0 && !isEmailValid}
                  aria-describedby="signup-email-error"
                />
                {email.length > 0 && !isEmailValid ? (
                  <p id="signup-email-error" className="text-xs text-destructive">
                    Please enter a valid email address.
                  </p>
                ) : null}
              </div>
              {error ? <p className="text-sm text-destructive">{error}</p> : null}
              <Button
                type="submit"
                className="w-full"
                disabled={!isEmailValid || submitting}
              >
                {submitting ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Sending...
                  </span>
                ) : (
                  "Sign up"
                )}
              </Button>
            </form>
          )}
          <p className="mt-4 text-center text-sm text-muted-foreground">
            Already registered?{" "}
            <Link href="/signin" className="font-semibold text-primary">
              Sign in
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
