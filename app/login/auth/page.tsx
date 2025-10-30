"use client";

import { FormEvent, useMemo, useState } from "react";
import Link from "next/link";
import { Loader2, RefreshCw } from "lucide-react";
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

export default function VerifyCodePage() {
  const { handleVerify, handleLogin, submitting, user, error } = useAuth();
  const [code, setCode] = useState("");
  const [resending, setResending] = useState(false);

  const email = user?.email ?? "";
  const codeValue = code.trim();
  const isCodeValid = useMemo(() => codeValue.length >= 6, [codeValue]);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isCodeValid || submitting) return;
    try {
      await handleVerify(codeValue);
    } catch {
      // toast already shown
    }
  };

  const resendCode = async () => {
    if (!email) return;
    try {
      setResending(true);
      await handleLogin(email);
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-gradient-to-b from-background via-background to-primary/10 px-4">
      <div className="absolute right-4 top-4">
        <ThemeToggle />
      </div>
      <Card className="w-full max-w-md shadow-xl">
        <CardHeader className="space-y-3">
          <CardTitle className="text-2xl">Verify your code</CardTitle>
          <CardDescription>
            Enter the one-time code we sent to {email || "your email address"}.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={onSubmit} noValidate>
            <div className="space-y-2">
              <label
                htmlFor="auth-code"
                className="block text-sm font-medium text-muted-foreground"
              >
                Verification code
              </label>
              <Input
                id="auth-code"
                placeholder="code"
                autoFocus
                value={code}
                inputMode="numeric"
                autoComplete="one-time-code"
                onChange={(event) => setCode(event.target.value)}
                aria-invalid={code.length > 0 && !isCodeValid}
                aria-describedby="auth-code-error"
              />
              {code.length > 0 && !isCodeValid ? (
                <p id="auth-code-error" className="text-xs text-destructive">
                  Codes are at least 6 characters.
                </p>
              ) : null}
            </div>
            {error ? <p className="text-sm text-destructive">{error}</p> : null}
            <Button
              type="submit"
              className="w-full"
              disabled={!isCodeValid || submitting}
            >
              {submitting ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Verifying...
                </span>
              ) : (
                "Verify"
              )}
            </Button>
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>Didn't get a code?</span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="gap-2 px-3"
                onClick={resendCode}
                disabled={!email || resending}
              >
                {resending ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <RefreshCw className="h-3.5 w-3.5" />
                )}
                Resend
              </Button>
            </div>
            <p className="text-center text-sm text-muted-foreground">
              Have an issue? <Link href="/signin" className="font-semibold text-primary">Start over</Link>
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
