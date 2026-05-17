"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertCircle, Activity, TrendingUp, Clock } from "lucide-react";
import { RedisMonitor } from "@/components/redis-monitor";

export default function MonitoringPage() {
  const sentryDsn = process.env.NEXT_PUBLIC_SENTRY_DSN;
  const sentryOrg = process.env.SENTRY_ORG || "write-peak-ltd";
  const sentryProject = process.env.SENTRY_PROJECT || "venda-shop-kenya";
  
  const sentryDashboardUrl = `https://sentry.io/organizations/${sentryOrg}/projects/${sentryProject}/`;
  const sentryIssuesUrl = `https://sentry.io/organizations/${sentryOrg}/issues/?project=${sentryProject}`;
  const sentryPerformanceUrl = `https://sentry.io/organizations/${sentryOrg}/performance/?project=${sentryProject}`;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">System Monitoring</h1>
        <p className="text-muted-foreground">
          Real-time error tracking and performance monitoring with Sentry
        </p>
      </div>

      {/* Status Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-green-500" />
            Sentry Status
          </CardTitle>
          <CardDescription>
            Error tracking and performance monitoring is active
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <p className="text-sm font-medium">Organization</p>
              <p className="text-sm text-muted-foreground">{sentryOrg}</p>
            </div>
            <div className="space-y-2">
              <p className="text-sm font-medium">Project</p>
              <p className="text-sm text-muted-foreground">{sentryProject}</p>
            </div>
          </div>
          
          {sentryDsn ? (
            <div className="rounded-lg bg-green-50 p-4 dark:bg-green-950">
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                <p className="text-sm font-medium text-green-900 dark:text-green-100">
                  Monitoring Active
                </p>
              </div>
              <p className="text-xs text-green-700 dark:text-green-300 mt-1">
                All errors and performance metrics are being tracked
              </p>
            </div>
          ) : (
            <div className="rounded-lg bg-yellow-50 p-4 dark:bg-yellow-950">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-yellow-600" />
                <p className="text-sm font-medium text-yellow-900 dark:text-yellow-100">
                  Sentry Not Configured
                </p>
              </div>
              <p className="text-xs text-yellow-700 dark:text-yellow-300 mt-1">
                Add NEXT_PUBLIC_SENTRY_DSN to environment variables
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Redis Cache Monitor */}
      <RedisMonitor />

      {/* Quick Links */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <AlertCircle className="h-4 w-4" />
              Error Tracking
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              View all errors and exceptions in real-time
            </p>
            <a
              href={sentryIssuesUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              View Issues
            </a>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <TrendingUp className="h-4 w-4" />
              Performance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Monitor API response times and bottlenecks
            </p>
            <a
              href={sentryPerformanceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              View Performance
            </a>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Clock className="h-4 w-4" />
              Dashboard
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Full Sentry dashboard with all metrics
            </p>
            <a
              href={sentryDashboardUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              Open Dashboard
            </a>
          </CardContent>
        </Card>
      </div>

      {/* Features */}
      <Card>
        <CardHeader>
          <CardTitle>Monitoring Features</CardTitle>
          <CardDescription>
            What you can track with Sentry
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <h3 className="font-medium">Error Tracking</h3>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Real-time error notifications</li>
                <li>• Stack traces with source code</li>
                <li>• Error frequency and trends</li>
                <li>• User impact analysis</li>
              </ul>
            </div>
            <div className="space-y-2">
              <h3 className="font-medium">Performance Monitoring</h3>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• API response time tracking</li>
                <li>• Database query performance</li>
                <li>• Page load metrics</li>
                <li>• Bottleneck identification</li>
              </ul>
            </div>
            <div className="space-y-2">
              <h3 className="font-medium">Session Replay</h3>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• See what users experienced</li>
                <li>• Reproduce bugs easily</li>
                <li>• User journey analysis</li>
                <li>• Click and scroll tracking</li>
              </ul>
            </div>
            <div className="space-y-2">
              <h3 className="font-medium">Alerts & Notifications</h3>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Email alerts for critical errors</li>
                <li>• Slack integration available</li>
                <li>• Custom alert rules</li>
                <li>• Release tracking</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Test Error Button */}
      <Card>
        <CardHeader>
          <CardTitle>Test Sentry Integration</CardTitle>
          <CardDescription>
            Trigger a test error to verify Sentry is working
          </CardDescription>
        </CardHeader>
        <CardContent>
          <button
            onClick={() => {
              throw new Error("Test error from admin monitoring page");
            }}
            className="inline-flex items-center justify-center rounded-md bg-destructive px-4 py-2 text-sm font-medium text-destructive-foreground hover:bg-destructive/90 transition-colors"
          >
            Trigger Test Error
          </button>
          <p className="text-xs text-muted-foreground mt-2">
            This will send a test error to Sentry. Check your Sentry dashboard to see it appear.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
