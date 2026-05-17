"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { Loader2, DollarSign, Users, Calendar, CheckCircle2, XCircle, Clock } from "lucide-react";

type PayoutStatus = "PENDING" | "PROCESSING" | "COMPLETED" | "FAILED" | "CANCELLED";
type PayoutRecipientType = "SELLER" | "DELIVERY_PERSON";

interface Payout {
  id: string;
  recipientId: string;
  recipientType: PayoutRecipientType;
  recipientName: string;
  amount: number;
  payoutMethod: string;
  payoutNumber: number;
  periodStart: string;
  periodEnd: string;
  status: PayoutStatus;
  processedAt?: string;
  processedBy?: string;
  notes?: string;
  createdAt: string;
}

interface PayoutSummary {
  totalPending: number;
  totalAmount: number;
  sellerCount: number;
  deliveryPartnerCount: number;
}

export default function PayoutsPage() {
  const [payouts, setPayouts] = useState<Payout[]>([]);
  const [summary, setSummary] = useState<PayoutSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [selectedPayout, setSelectedPayout] = useState<Payout | null>(null);
  const [processingPayout, setProcessingPayout] = useState(false);
  const [notes, setNotes] = useState("");
  const [filterStatus, setFilterStatus] = useState<PayoutStatus | "ALL">("PENDING");
  const [filterType, setFilterType] = useState<PayoutRecipientType | "ALL">("ALL");

  useEffect(() => {
    fetchPayouts();
  }, [filterStatus, filterType]);

  const fetchPayouts = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filterStatus !== "ALL") params.append("status", filterStatus);
      if (filterType !== "ALL") params.append("type", filterType);

      const response = await fetch(`/api/admin/payouts?${params}`);
      if (!response.ok) throw new Error("Failed to fetch payouts");

      const data = await response.json();
      setPayouts(data.payouts);
      setSummary(data.summary);
    } catch (error) {
      console.error("Error fetching payouts:", error);
      toast.error("Failed to load payouts");
    } finally {
      setLoading(false);
    }
  };

  const generatePayouts = async () => {
    try {
      setGenerating(true);
      const response = await fetch("/api/admin/payouts/generate", {
        method: "POST",
      });

      if (!response.ok) throw new Error("Failed to generate payouts");

      const data = await response.json();
      toast.success(`Generated ${data.count} payout records`);
      fetchPayouts();
    } catch (error) {
      console.error("Error generating payouts:", error);
      toast.error("Failed to generate payouts");
    } finally {
      setGenerating(false);
    }
  };

  const markPayoutCompleted = async () => {
    if (!selectedPayout) return;

    try {
      setProcessingPayout(true);
      const response = await fetch(`/api/admin/payouts/${selectedPayout.id}/complete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notes }),
      });

      if (!response.ok) throw new Error("Failed to mark payout as completed");

      toast.success("Payout marked as completed");
      setSelectedPayout(null);
      setNotes("");
      fetchPayouts();
    } catch (error) {
      console.error("Error completing payout:", error);
      toast.error("Failed to complete payout");
    } finally {
      setProcessingPayout(false);
    }
  };

  const markPayoutFailed = async () => {
    if (!selectedPayout || !notes.trim()) {
      toast.error("Please provide a reason for the failure");
      return;
    }

    try {
      setProcessingPayout(true);
      const response = await fetch(`/api/admin/payouts/${selectedPayout.id}/fail`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notes }),
      });

      if (!response.ok) throw new Error("Failed to mark payout as failed");

      toast.success("Payout marked as failed");
      setSelectedPayout(null);
      setNotes("");
      fetchPayouts();
    } catch (error) {
      console.error("Error failing payout:", error);
      toast.error("Failed to update payout");
    } finally {
      setProcessingPayout(false);
    }
  };

  const getStatusBadge = (status: PayoutStatus) => {
    const variants: Record<PayoutStatus, { variant: "default" | "secondary" | "destructive" | "outline"; icon: any }> = {
      PENDING: { variant: "outline", icon: Clock },
      PROCESSING: { variant: "secondary", icon: Loader2 },
      COMPLETED: { variant: "default", icon: CheckCircle2 },
      FAILED: { variant: "destructive", icon: XCircle },
      CANCELLED: { variant: "destructive", icon: XCircle },
    };

    const { variant, icon: Icon } = variants[status];
    return (
      <Badge variant={variant} className="flex items-center gap-1 w-fit">
        <Icon className="h-3 w-3" />
        {status}
      </Badge>
    );
  };

  const formatCurrency = (amount: number) => {
    return `KES ${amount.toLocaleString("en-KE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-KE", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Weekly Payouts</h1>
          <p className="text-muted-foreground">
            Manage payments to sellers and delivery partners
          </p>
        </div>
        <Button onClick={generatePayouts} disabled={generating}>
          {generating ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Generating...
            </>
          ) : (
            "Generate New Payouts"
          )}
        </Button>
      </div>

      {summary && (
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending Payouts</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{summary.totalPending}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Amount</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(summary.totalAmount)}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Sellers</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{summary.sellerCount}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Delivery Partners</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{summary.deliveryPartnerCount}</div>
            </CardContent>
          </Card>
        </div>
      )}

      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle>Payout Records</CardTitle>
              <CardDescription>View and manage all payout transactions</CardDescription>
            </div>
            <div className="flex gap-2">
              <Select value={filterStatus} onValueChange={(value) => setFilterStatus(value as PayoutStatus | "ALL")}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Status</SelectItem>
                  <SelectItem value="PENDING">Pending</SelectItem>
                  <SelectItem value="PROCESSING">Processing</SelectItem>
                  <SelectItem value="COMPLETED">Completed</SelectItem>
                  <SelectItem value="FAILED">Failed</SelectItem>
                </SelectContent>
              </Select>

              <Select value={filterType} onValueChange={(value) => setFilterType(value as PayoutRecipientType | "ALL")}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Filter by type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Types</SelectItem>
                  <SelectItem value="SELLER">Sellers</SelectItem>
                  <SelectItem value="DELIVERY_PERSON">Delivery Partners</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center items-center py-8">
              <Loader2 className="h-8 w-8 animate-spin" />
            </div>
          ) : payouts.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No payouts found. Click "Generate New Payouts" to create payout records.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Recipient</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Payout Method</TableHead>
                  <TableHead>Period</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payouts.map((payout) => (
                  <TableRow key={payout.id}>
                    <TableCell className="font-medium">{payout.recipientName}</TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {payout.recipientType === "SELLER" ? "Seller" : "Delivery Partner"}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-semibold">{formatCurrency(payout.amount)}</TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <div>{payout.payoutMethod === "MPESA_TILL" ? "M-Pesa Till" : "M-Pesa Paybill"}</div>
                        <div className="text-muted-foreground">{payout.payoutNumber}</div>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm">
                      <div>{formatDate(payout.periodStart)}</div>
                      <div className="text-muted-foreground">to {formatDate(payout.periodEnd)}</div>
                    </TableCell>
                    <TableCell>{getStatusBadge(payout.status)}</TableCell>
                    <TableCell>
                      {payout.status === "PENDING" && (
                        <Button
                          size="sm"
                          onClick={() => setSelectedPayout(payout)}
                        >
                          Process
                        </Button>
                      )}
                      {payout.notes && (
                        <div className="text-xs text-muted-foreground mt-1">
                          Note: {payout.notes}
                        </div>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!selectedPayout} onOpenChange={(open) => !open && setSelectedPayout(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Process Payout</DialogTitle>
            <DialogDescription>
              Process payment for {selectedPayout?.recipientName}
            </DialogDescription>
          </DialogHeader>

          {selectedPayout && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <Label className="text-muted-foreground">Amount</Label>
                  <div className="font-semibold">{formatCurrency(selectedPayout.amount)}</div>
                </div>
                <div>
                  <Label className="text-muted-foreground">Type</Label>
                  <div className="font-semibold">
                    {selectedPayout.recipientType === "SELLER" ? "Seller" : "Delivery Partner"}
                  </div>
                </div>
                <div>
                  <Label className="text-muted-foreground">Payout Method</Label>
                  <div className="font-semibold">
                    {selectedPayout.payoutMethod === "MPESA_TILL" ? "M-Pesa Till" : "M-Pesa Paybill"}
                  </div>
                </div>
                <div>
                  <Label className="text-muted-foreground">Account Number</Label>
                  <div className="font-semibold">{selectedPayout.payoutNumber}</div>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notes (Optional)</Label>
                <Textarea
                  id="notes"
                  placeholder="Add any notes about this payout..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                />
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-sm">
                <p className="font-semibold text-yellow-800 mb-2">⚠️ Manual Payment Required</p>
                <p className="text-yellow-700">
                  Please process this payment manually via M-Pesa Business Platform to{" "}
                  <span className="font-semibold">{selectedPayout.payoutNumber}</span> for{" "}
                  <span className="font-semibold">{formatCurrency(selectedPayout.amount)}</span>.
                </p>
              </div>
            </div>
          )}

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setSelectedPayout(null);
                setNotes("");
              }}
              disabled={processingPayout}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={markPayoutFailed}
              disabled={processingPayout}
            >
              Mark as Failed
            </Button>
            <Button onClick={markPayoutCompleted} disabled={processingPayout}>
              {processingPayout ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : (
                "Mark as Completed"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
