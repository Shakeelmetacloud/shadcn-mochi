"use client";

import { useEffect, useMemo } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { extractCode, extractMessage, extractStatus, type AppError } from "@/lib/error-utils";

interface ErrorDetails {
  statusLabel?: string;
  title: string;
  description: string;
  primaryAction: { label: string; href: string };
  secondaryAction?: { label: string; href: string };
  showRetry: boolean;
  toastMessage: string;
}

const FALLBACK_DETAILS: ErrorDetails = {
  title: "Something went wrong",
  description:
    "We hit an unexpected issue. You can try the last action again or head back to the dashboard.",
  primaryAction: { label: "Back to dashboard", href: "/overview" },
  secondaryAction: { label: "Go home", href: "/" },
  showRetry: true,
  toastMessage: "Unexpected error occurred"
};

const resolveDetails = (error: AppError): ErrorDetails => {
  const status = extractStatus(error);
  const message = extractMessage(error, FALLBACK_DETAILS.title);

  switch (status) {
    case 400:
      return {
        statusLabel: "400",
        title: "Bad request",
        description:
          "The request couldn’t be processed. Double-check your data and try again.",
        primaryAction: { label: "Back to dashboard", href: "/overview" },
        secondaryAction: { label: "Go home", href: "/" },
        showRetry: true,
        toastMessage: message
      };
    case 401:
      return {
        statusLabel: "401",
        title: "Unauthorized",
        description: "Your session expired or you need to sign in to continue.",
        primaryAction: { label: "Go to sign-in", href: "/signin" },
        secondaryAction: { label: "Back to home", href: "/" },
        showRetry: false,
        toastMessage: "Please sign in to continue"
      };
    case 404:
      return {
        statusLabel: "404",
        title: "Page not found",
        description: "We couldn’t find the page you were looking for.",
        primaryAction: { label: "Back to dashboard", href: "/overview" },
        secondaryAction: { label: "Go home", href: "/" },
        showRetry: false,
        toastMessage: "Requested resource was not found"
      };
    case 500:
    case 502:
      return {
        statusLabel: `${status}`,
        title: "Server error",
        description:
          "Our services are having a moment. Please try again in a few seconds.",
        primaryAction: { label: "Back to dashboard", href: "/overview" },
        secondaryAction: { label: "Contact support", href: "/overview" },
        showRetry: true,
        toastMessage: "Server error – please try again"
      };
    default:
      return {
        ...FALLBACK_DETAILS,
        statusLabel: status ? String(status) : undefined,
        toastMessage: message
      };
  }
};

export default function GlobalError({
  error,
  reset
}: {
  error: AppError;
  reset: () => void;
}) {
  const details = useMemo(() => resolveDetails(error), [error]);
  const message = error?.message ?? "Unknown error";
  const code = extractCode(error);
  const digest = error?.digest;

  useEffect(() => {
    console.error(error);
    toast.error(details.toastMessage);
  }, [error, details.toastMessage]);

  return (
    <html lang="en">
      <body className="flex min-h-screen items-center justify-center bg-gradient-to-b from-background via-background to-primary/5 px-4">
        <Card className="w-full max-w-xl rounded-3xl border border-border/60 bg-card/95 text-card-foreground shadow-2xl backdrop-blur">
          <CardHeader className="space-y-2 text-center">
            {details.statusLabel ? (
              <p className="text-xs uppercase tracking-widest text-muted-foreground">
                {details.statusLabel}
              </p>
            ) : null}
            <CardTitle className="text-3xl font-semibold">{details.title}</CardTitle>
            <CardDescription>{details.description}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6 text-center">
            <div className="space-y-1 rounded-2xl bg-muted/20 p-4 text-sm">
              <p className="font-medium text-card-foreground">{message}</p>
              {code ? (
                <p className="text-xs uppercase tracking-wide text-muted-foreground">
                  Code: {code}
                </p>
              ) : null}
              {digest ? (
                <p className="text-xs text-muted-foreground">Digest: {digest}</p>
              ) : null}
            </div>
            <div className="flex flex-wrap justify-center gap-3">
              {details.showRetry ? (
                <Button className="rounded-full px-6" onClick={() => reset()}>
                  Try again
                </Button>
              ) : null}
              <Button asChild className="rounded-full px-6">
                <Link href={details.primaryAction.href}>{details.primaryAction.label}</Link>
              </Button>
              {details.secondaryAction ? (
                <Button
                  asChild
                  variant="secondary"
                  className="rounded-full px-6"
                >
                  <Link href={details.secondaryAction.href}>
                    {details.secondaryAction.label}
                  </Link>
                </Button>
              ) : null}
            </div>
          </CardContent>
        </Card>
      </body>
    </html>
  );
}
