'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { PackageX, Clock, CheckCircle, XCircle, TrendingUp, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';

interface ReturnRequest {
  id: string;
  raNumber: string;
  orderId: string;
  returnReason: string;
  status: string;
  refundAmount: number | null;
  createdAt: string;
  user: {
    name: string;
    email: string;
  };
  order: {
    id: string;
  };
}

interface Statistics {
  totalReturns: number;
  pendingReturns: number;
  approvedReturns: number;
  completedReturns: number;
  averageProcessingDays: number;
}

function ReturnsManagementPageContent() {
  const [returns, setReturns] = useState<ReturnRequest[]>([]);
  const [statistics, setStatistics] = useState<Statistics | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchReturns();
    fetchStatistics();
  }, [statusFilter]);

  const fetchReturns = async () => {
    try {
      setLoading(true);
      setError(null);
      const url = statusFilter === 'all' 
        ? '/api/admin/returns'
        : `/api/admin/returns?status=${statusFilter}`;
      
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Failed to fetch returns: ${response.statusText}`);
      }
      const data = await response.json();
      setReturns(data.returns || []);
    } catch (error: any) {
      console.error('Error fetching returns:', error);
      setError(error.message || 'Failed to load returns');
      toast.error('Failed to load returns. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fetchStatistics = async () => {
    try {
      const response = await fetch('/api/admin/returns?action=statistics');
      if (!response.ok) {
        throw new Error('Failed to fetch statistics');
      }
      const data = await response.json();
      setStatistics(data.statistics);
    } catch (error: any) {
      console.error('Error fetching statistics:', error);
      toast.error('Failed to load statistics');
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      PENDING_APPROVAL: 'bg-yellow-100 text-yellow-800',
      APPROVED: 'bg-blue-100 text-blue-800',
      REJECTED: 'bg-red-100 text-red-800',
      IN_TRANSIT: 'bg-purple-100 text-purple-800',
      RECEIVED: 'bg-indigo-100 text-indigo-800',
      INSPECTING: 'bg-orange-100 text-orange-800',
      REFUND_COMPLETED: 'bg-green-100 text-green-800',
      COMPLETED: 'bg-gray-100 text-gray-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Returns & Refunds Management</h1>
          <p className="text-gray-600 mt-1">Manage customer return requests and process refunds</p>
        </div>
      </div>

      {/* Statistics Cards */}
      {statistics && (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Returns</CardTitle>
              <PackageX className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{statistics.totalReturns}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending</CardTitle>
              <Clock className="h-4 w-4 text-yellow-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{statistics.pendingReturns}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Approved</CardTitle>
              <CheckCircle className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{statistics.approvedReturns}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Completed</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{statistics.completedReturns}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg. Processing</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{statistics.averageProcessingDays.toFixed(1)} days</div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Filters */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Return Requests</CardTitle>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Returns</SelectItem>
                <SelectItem value="PENDING_APPROVAL">Pending Approval</SelectItem>
                <SelectItem value="APPROVED">Approved</SelectItem>
                <SelectItem value="REJECTED">Rejected</SelectItem>
                <SelectItem value="IN_TRANSIT">In Transit</SelectItem>
                <SelectItem value="RECEIVED">Received</SelectItem>
                <SelectItem value="INSPECTING">Inspecting</SelectItem>
                <SelectItem value="REFUND_COMPLETED">Refund Completed</SelectItem>
                <SelectItem value="COMPLETED">Completed</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {error ? (
            <div className="text-center py-8">
              <div className="flex flex-col items-center gap-3">
                <AlertCircle className="h-12 w-12 text-red-500" />
                <p className="text-gray-600">{error}</p>
                <Button onClick={fetchReturns} variant="outline">
                  Try Again
                </Button>
              </div>
            </div>
          ) : loading ? (
            <div className="text-center py-8 text-gray-500">Loading returns...</div>
          ) : returns.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No return requests found
            </div>
          ) : (
            <div className="space-y-4">
              {returns.map((returnRequest) => (
                <div
                  key={returnRequest.id}
                  className="border rounded-lg p-4 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold text-lg">
                          RA #{returnRequest.raNumber}
                        </h3>
                        <Badge className={getStatusColor(returnRequest.status)}>
                          {returnRequest.status.replace(/_/g, ' ')}
                        </Badge>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
                        <div>
                          <span className="font-medium">Customer:</span> {returnRequest.user.name}
                        </div>
                        <div>
                          <span className="font-medium">Email:</span> {returnRequest.user.email}
                        </div>
                        <div>
                          <span className="font-medium">Order ID:</span> {returnRequest.orderId.slice(0, 8)}...
                        </div>
                        <div>
                          <span className="font-medium">Reason:</span> {returnRequest.returnReason.replace(/_/g, ' ')}
                        </div>
                        <div>
                          <span className="font-medium">Requested:</span> {formatDate(returnRequest.createdAt)}
                        </div>
                        {returnRequest.refundAmount && (
                          <div>
                            <span className="font-medium">Refund Amount:</span> KES {returnRequest.refundAmount.toLocaleString()}
                          </div>
                        )}
                      </div>
                    </div>

                    <Link href={`/admin/returns/${returnRequest.id}`}>
                      <Button variant="outline" size="sm">
                        View Details
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function ReturnsManagementPage() {
  return <ReturnsManagementPageContent />;
}
