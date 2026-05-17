"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { formatCurrency } from "@/lib/formatters";
import { 
  DollarSign, 
  TrendingUp, 
  Users, 
  Calendar,
  Download,
  RefreshCw,
  CheckCircle,
  Clock,
  AlertCircle
} from "lucide-react";
import { toast } from "sonner";

interface WeeklyPayout {
  id: string;
  weekNumber: number;
  year: number;
  recipientName: string;
  recipientType: string;
  grossAmount: number;
  platformCommission: number;
  netAmount: number;
  payoutMethod: string;
  payoutNumber: number;
  status: string;
}

interface CommissionSummary {
  weekNumber: number;
  year: number;
  weekStart: string;
  weekEnd: string;
  totalSalesCommission: number;
  totalDeliveryCommission: number;
  totalPlatformEarnings: number;
  orderCount: number;
}

interface QuarterlyReport {
  quarter: number;
  year: number;
  totalRevenue: number;
  totalSalesCommission: number;
  totalDeliveryCommission: number;
  totalPlatformEarnings: number;
  totalSellerPayouts: number;
  totalDeliveryPayouts: number;
  totalPayouts: number;
  totalOrders: number;
  completedOrders: number;
  cancelledOrders: number;
  mpesaRevenue: number;
  cardRevenue: number;
}

export default function FinancialsPage() {
  const [payouts, setPayouts] = useState<WeeklyPayout[]>([]);
  const [commissionSummary, setCommissionSummary] = useState<CommissionSummary | null>(null);
  const [quarterlyReport, setQuarterlyReport] = useState<QuarterlyReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  const currentDate = new Date();
  const currentQuarter = Math.ceil((currentDate.getMonth() + 1) / 3);
  const currentYear = currentDate.getFullYear();

  useEffect(() => {
    fetchFinancialData();
  }, []);

  const fetchFinancialData = async () => {
    setLoading(true);
    try {
      // Fetch weekly payouts
      const payoutsRes = await fetch("/api/admin/financials/weekly-payouts");
      const payoutsData = await payoutsRes.json();
      if (payoutsData.success) {
        setPayouts(payoutsData.data.payouts);
      }

      // Fetch commission summary
      const commissionRes = await fetch("/api/admin/financials/commission-summary");
      const commissionData = await commissionRes.json();
      if (commissionData.success) {
        setCommissionSummary(commissionData.data);
      }

      // Fetch quarterly report
      const reportRes = await fetch(`/api/admin/financials/quarterly-report?quarter=${currentQuarter}&year=${currentYear}`);
      const reportData = await reportRes.json();
      if (reportData.success) {
        setQuarterlyReport(reportData.data);
      }
    } catch (error) {
      console.error("Failed to fetch financial data:", error);
      toast.error("Failed to load financial data");
    } finally {
      setLoading(false);
    }
  };

  const generateWeeklyPayouts = async () => {
    setGenerating(true);
    try {
      const res = await fetch("/api/admin/financials/weekly-payouts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(data.message);
        fetchFinancialData();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error("Failed to generate payouts");
    } finally {
      setGenerating(false);
    }
  };

  const processPayout = async (payoutId: string, status: string) => {
    try {
      const res = await fetch("/api/admin/financials/process-payout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ payoutId, status }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(data.message);
        fetchFinancialData();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error("Failed to process payout");
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case "PENDING":
        return <Clock className="h-4 w-4 text-yellow-600" />;
      case "PROCESSING":
        return <RefreshCw className="h-4 w-4 text-blue-600 animate-spin" />;
      default:
        return <AlertCircle className="h-4 w-4 text-gray-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return "bg-green-100 text-green-800";
      case "PENDING":
        return "bg-yellow-100 text-yellow-800";
      case "PROCESSING":
        return "bg-blue-100 text-blue-800";
      case "APPROVED":
        return "bg-purple-100 text-purple-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  if (loading) {
    return (
      <div className="p-8">
        <div className="flex items-center justify-center h-64">
          <RefreshCw className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  const totalPayoutsDue = payouts
    .filter(p => p.status === "PENDING" || p.status === "APPROVED")
    .reduce((sum, p) => sum + p.netAmount, 0);

  const totalCommissionThisWeek = commissionSummary
    ? commissionSummary.totalPlatformEarnings
    : 0;

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Financial Management</h1>
          <p className="text-muted-foreground mt-1">
            Weekly payouts, commission tracking, and quarterly reports
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={fetchFinancialData} variant="outline">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button onClick={generateWeeklyPayouts} disabled={generating}>
            {generating ? (
              <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Calendar className="h-4 w-4 mr-2" />
            )}
            Generate Payouts
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Payouts Due</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalPayoutsDue)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {payouts.filter(p => p.status === "PENDING" || p.status === "APPROVED").length} pending payouts
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">This Week's Commission</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalCommissionThisWeek)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {commissionSummary?.orderCount || 0} orders
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Quarterly Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(quarterlyReport?.totalRevenue || 0)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Q{currentQuarter} {currentYear}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Platform Earnings (Q{currentQuarter})</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(quarterlyReport?.totalPlatformEarnings || 0)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              7% commission
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Weekly Commission Breakdown */}
      {commissionSummary && (
        <Card>
          <CardHeader>
            <CardTitle>Weekly Commission Breakdown</CardTitle>
            <p className="text-sm text-muted-foreground">
              Week {commissionSummary.weekNumber}, {commissionSummary.year}
            </p>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-600 font-medium">Sales Commission (7%)</p>
                <p className="text-2xl font-bold text-blue-900 mt-1">
                  {formatCurrency(commissionSummary.totalSalesCommission)}
                </p>
              </div>
              <div className="p-4 bg-green-50 rounded-lg">
                <p className="text-sm text-green-600 font-medium">Delivery Commission (7%)</p>
                <p className="text-2xl font-bold text-green-900 mt-1">
                  {formatCurrency(commissionSummary.totalDeliveryCommission)}
                </p>
              </div>
              <div className="p-4 bg-purple-50 rounded-lg">
                <p className="text-sm text-purple-600 font-medium">Total Platform Earnings</p>
                <p className="text-2xl font-bold text-purple-900 mt-1">
                  {formatCurrency(commissionSummary.totalPlatformEarnings)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Weekly Payouts */}
      <Card>
        <CardHeader>
          <CardTitle>Weekly Payouts - Due by Saturday 7 PM</CardTitle>
          <p className="text-sm text-muted-foreground">
            Payouts for sellers and delivery persons
          </p>
        </CardHeader>
        <CardContent>
          {payouts.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No payouts generated for this week</p>
              <Button onClick={generateWeeklyPayouts} className="mt-4" disabled={generating}>
                Generate Payouts
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {payouts.map((payout) => (
                <div
                  key={payout.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h4 className="font-semibold">{payout.recipientName}</h4>
                      <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(payout.status)}`}>
                        {payout.status}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                      {payout.recipientType === "SELLER" ? "Seller" : "Delivery Person"} • 
                      {payout.payoutMethod} {payout.payoutNumber}
                    </p>
                  </div>
                  <div className="text-right mr-4">
                    <p className="text-sm text-muted-foreground">Gross: {formatCurrency(payout.grossAmount)}</p>
                    <p className="text-sm text-muted-foreground">Commission: -{formatCurrency(payout.platformCommission)}</p>
                    <p className="font-bold text-lg">{formatCurrency(payout.netAmount)}</p>
                  </div>
                  <div className="flex gap-2">
                    {payout.status === "PENDING" && (
                      <Button
                        size="sm"
                        onClick={() => processPayout(payout.id, "APPROVED")}
                      >
                        Approve
                      </Button>
                    )}
                    {payout.status === "APPROVED" && (
                      <Button
                        size="sm"
                        onClick={() => processPayout(payout.id, "COMPLETED")}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        Mark Paid
                      </Button>
                    )}
                    {payout.status === "COMPLETED" && (
                      <div className="flex items-center gap-1 text-green-600">
                        {getStatusIcon(payout.status)}
                        <span className="text-sm">Paid</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quarterly Report */}
      {quarterlyReport && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Quarterly Financial Report</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Q{quarterlyReport.quarter} {quarterlyReport.year}
                </p>
              </div>
              <Button variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Export Report
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Revenue Breakdown */}
            <div>
              <h3 className="font-semibold mb-3">Revenue Breakdown</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 border rounded-lg">
                  <p className="text-sm text-muted-foreground">Total Revenue</p>
                  <p className="text-2xl font-bold">{formatCurrency(quarterlyReport.totalRevenue)}</p>
                </div>
                <div className="p-4 border rounded-lg">
                  <p className="text-sm text-muted-foreground">Platform Earnings (7%)</p>
                  <p className="text-2xl font-bold text-green-600">{formatCurrency(quarterlyReport.totalPlatformEarnings)}</p>
                </div>
                <div className="p-4 border rounded-lg">
                  <p className="text-sm text-muted-foreground">M-Pesa Revenue</p>
                  <p className="text-2xl font-bold">{formatCurrency(quarterlyReport.mpesaRevenue)}</p>
                </div>
                <div className="p-4 border rounded-lg">
                  <p className="text-sm text-muted-foreground">Card Revenue</p>
                  <p className="text-2xl font-bold">{formatCurrency(quarterlyReport.cardRevenue)}</p>
                </div>
              </div>
            </div>

            <Separator />

            {/* Commission Breakdown */}
            <div>
              <h3 className="font-semibold mb-3">Commission Breakdown</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 border rounded-lg">
                  <p className="text-sm text-muted-foreground">Sales Commission</p>
                  <p className="text-2xl font-bold">{formatCurrency(quarterlyReport.totalSalesCommission)}</p>
                </div>
                <div className="p-4 border rounded-lg">
                  <p className="text-sm text-muted-foreground">Delivery Commission</p>
                  <p className="text-2xl font-bold">{formatCurrency(quarterlyReport.totalDeliveryCommission)}</p>
                </div>
              </div>
            </div>

            <Separator />

            {/* Payouts */}
            <div>
              <h3 className="font-semibold mb-3">Payouts</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 border rounded-lg">
                  <p className="text-sm text-muted-foreground">Seller Payouts</p>
                  <p className="text-2xl font-bold">{formatCurrency(quarterlyReport.totalSellerPayouts)}</p>
                </div>
                <div className="p-4 border rounded-lg">
                  <p className="text-sm text-muted-foreground">Delivery Payouts</p>
                  <p className="text-2xl font-bold">{formatCurrency(quarterlyReport.totalDeliveryPayouts)}</p>
                </div>
                <div className="p-4 border rounded-lg">
                  <p className="text-sm text-muted-foreground">Total Payouts</p>
                  <p className="text-2xl font-bold">{formatCurrency(quarterlyReport.totalPayouts)}</p>
                </div>
              </div>
            </div>

            <Separator />

            {/* Order Statistics */}
            <div>
              <h3 className="font-semibold mb-3">Order Statistics</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 border rounded-lg">
                  <p className="text-sm text-muted-foreground">Total Orders</p>
                  <p className="text-2xl font-bold">{quarterlyReport.totalOrders}</p>
                </div>
                <div className="p-4 border rounded-lg">
                  <p className="text-sm text-muted-foreground">Completed Orders</p>
                  <p className="text-2xl font-bold text-green-600">{quarterlyReport.completedOrders}</p>
                </div>
                <div className="p-4 border rounded-lg">
                  <p className="text-sm text-muted-foreground">Cancelled Orders</p>
                  <p className="text-2xl font-bold text-red-600">{quarterlyReport.cancelledOrders}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
