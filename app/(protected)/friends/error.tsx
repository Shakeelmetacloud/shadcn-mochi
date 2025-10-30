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
import { extractMessage, extractStatus, type AppError } from "@/lib/error-utils";

interface FriendsErrorProps {
  error: AppError;
  reset: () => void;
}

export default function FriendsError({ error, reset }: FriendsErrorProps) {
  const status = extractStatus(error);
  const message = useMemo(
    () => extractMessage(error, "Unable to load friends"),
    [error]
  );

  useEffect(() => {
    toast.error(message);
    console.error(error);
  }, [error, message]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4">
      <Card className="w-full max-w-lg rounded-3xl border border-border/60 bg-card shadow-xl">
        <CardHeader>
          <CardTitle>Unable to load friends</CardTitle>
          <CardDescription>
            {status === 401
              ? "Your session might have expired. Sign in again and try loading your friends."
              : "We couldn’t load your network right now. You can retry in a moment."}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="rounded-2xl bg-muted/30 p-4 text-sm text-muted-foreground">
            {message}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button onClick={() => reset()} className="rounded-full px-6">
              Retry
            </Button>
            <Button asChild variant="secondary" className="rounded-full px-6">
              <Link href="/overview">Back to overview</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
