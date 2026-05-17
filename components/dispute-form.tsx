'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { AlertCircle, Upload } from 'lucide-react';
import { toast } from 'sonner';

interface DisputeFormProps {
  orderId: string;
  onDisputeFiled?: () => void;
}

export function DisputeForm({ orderId, onDisputeFiled }: DisputeFormProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    category: '',
    description: '',
    desiredResolution: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.category || !formData.description || !formData.desiredResolution) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      setLoading(true);
      const response = await fetch('/api/disputes/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId,
          ...formData,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        toast.success('Dispute filed successfully! We will contact you within 4 hours.');
        setOpen(false);
        setFormData({
          category: '',
          description: '',
          desiredResolution: '',
        });
        onDisputeFiled?.();
      } else {
        toast.error(data.error || 'Failed to file dispute');
      }
    } catch (error) {
      console.error('Error filing dispute:', error);
      toast.error('Failed to file dispute. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="w-full">
          <AlertCircle className="h-4 w-4 mr-2" />
          File a Dispute
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>File a Dispute</DialogTitle>
          <DialogDescription>
            If you have an issue with your order, please provide details below. We will
            investigate and respond within 4 hours.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm">
            <p className="font-semibold text-blue-900 mb-2">Before filing a dispute:</p>
            <ul className="list-disc list-inside space-y-1 text-blue-800">
              <li>Try contacting the vendor directly first</li>
              <li>Disputes must be filed within 7 days of delivery</li>
              <li>Provide clear evidence (photos, videos, documents)</li>
              <li>Be specific about what went wrong</li>
            </ul>
          </div>

          <div>
            <Label htmlFor="category">
              Dispute Category <span className="text-red-500">*</span>
            </Label>
            <Select
              value={formData.category}
              onValueChange={(value) =>
                setFormData({ ...formData, category: value })
              }
            >
              <SelectTrigger id="category">
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="PRODUCT_QUALITY">
                  Product Quality Issues
                </SelectItem>
                <SelectItem value="DELIVERY_ISSUE">Delivery Problems</SelectItem>
                <SelectItem value="PRICING_PAYMENT">
                  Pricing or Payment Disputes
                </SelectItem>
                <SelectItem value="PRODUCT_MISREPRESENTATION">
                  Product Misrepresentation
                </SelectItem>
                <SelectItem value="REFUND_RETURN">Refund or Return Issues</SelectItem>
                <SelectItem value="CUSTOMER_SERVICE">
                  Customer Service Complaints
                </SelectItem>
                <SelectItem value="OTHER">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="description">
              Describe the Issue <span className="text-red-500">*</span>
            </Label>
            <Textarea
              id="description"
              placeholder="Please provide a detailed description of the problem. Include what happened, when it happened, and any relevant details..."
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              rows={5}
              required
            />
            <p className="text-xs text-gray-500 mt-1">
              Be as specific as possible. This helps us resolve your dispute faster.
            </p>
          </div>

          <div>
            <Label htmlFor="desiredResolution">
              What Resolution Do You Want? <span className="text-red-500">*</span>
            </Label>
            <Textarea
              id="desiredResolution"
              placeholder="E.g., Full refund, Replacement product, Partial refund, etc."
              value={formData.desiredResolution}
              onChange={(e) =>
                setFormData({ ...formData, desiredResolution: e.target.value })
              }
              rows={3}
              required
            />
          </div>

          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-sm">
            <p className="font-semibold text-yellow-900 mb-2">What happens next?</p>
            <ol className="list-decimal list-inside space-y-1 text-yellow-800">
              <li>The vendor has 24-48 hours to respond</li>
              <li>If unresolved, you can escalate to Venda Shop support</li>
              <li>Our team will investigate and provide a resolution within 7 business days</li>
              <li>You'll receive email updates throughout the process</li>
            </ol>
          </div>

          <div className="flex gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="flex-1">
              {loading ? 'Filing Dispute...' : 'File Dispute'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
