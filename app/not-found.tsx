import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-background via-background to-primary/10 px-4">
      <Card className="w-full max-w-xl rounded-3xl border border-border/60 bg-card text-card-foreground shadow-2xl">
        <CardHeader className="space-y-2 text-center">
          <p className="text-xs uppercase tracking-widest text-muted-foreground">404</p>
          <CardTitle className="text-3xl font-semibold">Page not found</CardTitle>
          <CardDescription>
            We looked everywhere but couldn&apos;t find the page you were trying to reach.
            Let&apos;s get you back on track.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap justify-center gap-3">
          <Button asChild className="rounded-full px-6">
            <Link href="/overview">Go to dashboard</Link>
          </Button>
          <Button asChild variant="secondary" className="rounded-full px-6">
            <Link href="/">Back to home</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
