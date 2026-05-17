"use client";

import { useState, useTransition } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { MoreHorizontal, Edit, Trash2, Loader2, Eye, MousePointerClick, Play, Pause } from "lucide-react";
import { toast } from "sonner";
import { AdForm } from "./ad-form";
import { deleteAdvertisement, updateAdStatus } from "../_actions/advertisements";
import Image from "next/image";
import { formatDistanceToNow } from "date-fns";

interface Advertisement {
  id: string;
  title: string;
  description: string | null;
  imageUrl: string;
  linkUrl: string | null;
  placement: string;
  status: string;
  priority: number;
  startDate: Date | null;
  endDate: Date | null;
  clickCount: number;
  viewCount: number;
  createdAt: Date;
  updatedAt: Date;
  createdBy: {
    id: string;
    name: string;
    email: string;
  };
}

interface AdsTableProps {
  ads: Advertisement[];
}

const statusColors: Record<string, string> = {
  DRAFT: "secondary",
  ACTIVE: "default",
  SCHEDULED: "outline",
  PAUSED: "destructive",
  EXPIRED: "secondary",
};

const placementLabels: Record<string, string> = {
  HOME_BANNER: "Home Banner",
  HOME_SIDEBAR: "Home Sidebar",
  PRODUCT_PAGE: "Product Page",
  CATEGORY_PAGE: "Category Page",
  CHECKOUT_PAGE: "Checkout Page",
};

export function AdsTable({ ads }: AdsTableProps) {
  const [isPending, startTransition] = useTransition();
  const [editingAd, setEditingAd] = useState<Advertisement | null>(null);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [deletingAd, setDeletingAd] = useState<Advertisement | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const handleEdit = (ad: Advertisement) => {
    setEditingAd(ad);
    setShowEditDialog(true);
  };

  const handleDelete = (ad: Advertisement) => {
    setDeletingAd(ad);
    setShowDeleteDialog(true);
  };

  const confirmDelete = async () => {
    if (!deletingAd) return;

    startTransition(async () => {
      try {
        const result = await deleteAdvertisement(deletingAd.id);

        if (result.success) {
          toast.success(result.message);
          setShowDeleteDialog(false);
          setDeletingAd(null);
        } else {
          toast.error(result.error);
        }
      } catch (error) {
        toast.error("Failed to delete advertisement");
      }
    });
  };

  const toggleStatus = async (ad: Advertisement) => {
    const newStatus = ad.status === "ACTIVE" ? "PAUSED" : "ACTIVE";
    
    startTransition(async () => {
      try {
        const result = await updateAdStatus(ad.id, newStatus);

        if (result.success) {
          toast.success(result.message);
        } else {
          toast.error(result.error);
        }
      } catch (error) {
        toast.error("Failed to update advertisement status");
      }
    });
  };

  return (
    <>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[80px]">Image</TableHead>
              <TableHead>Title</TableHead>
              <TableHead>Placement</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Priority</TableHead>
              <TableHead>Stats</TableHead>
              <TableHead>Schedule</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {ads.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                  No advertisements found. Create your first ad to get started.
                </TableCell>
              </TableRow>
            ) : (
              ads.map((ad) => (
                <TableRow key={ad.id}>
                  <TableCell>
                    <div className="relative w-16 h-16 rounded overflow-hidden bg-gray-100">
                      <Image
                        src={ad.imageUrl}
                        alt={ad.title}
                        fill
                        className="object-cover"
                        sizes="64px"
                      />
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="font-medium">{ad.title}</div>
                    {ad.description && (
                      <div className="text-sm text-muted-foreground line-clamp-1">
                        {ad.description}
                      </div>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{placementLabels[ad.placement]}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={statusColors[ad.status] as any}>
                      {ad.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <span className="font-medium">{ad.priority}</span>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1 text-sm">
                      <div className="flex items-center gap-1">
                        <Eye className="h-3 w-3 text-muted-foreground" />
                        <span>{ad.viewCount}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <MousePointerClick className="h-3 w-3 text-muted-foreground" />
                        <span>{ad.clickCount}</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      {ad.startDate && (
                        <div className="text-muted-foreground">
                          Start: {new Date(ad.startDate).toLocaleDateString()}
                        </div>
                      )}
                      {ad.endDate && (
                        <div className="text-muted-foreground">
                          End: {new Date(ad.endDate).toLocaleDateString()}
                        </div>
                      )}
                      {!ad.startDate && !ad.endDate && (
                        <span className="text-muted-foreground">No schedule</span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <span className="sr-only">Open menu</span>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onClick={() => toggleStatus(ad)}
                          className="cursor-pointer"
                        >
                          {ad.status === "ACTIVE" ? (
                            <>
                              <Pause className="mr-2 h-4 w-4" />
                              Pause
                            </>
                          ) : (
                            <>
                              <Play className="mr-2 h-4 w-4" />
                              Activate
                            </>
                          )}
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleEdit(ad)}
                          className="cursor-pointer"
                        >
                          <Edit className="mr-2 h-4 w-4" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleDelete(ad)}
                          className="cursor-pointer text-destructive"
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <AdForm open={showEditDialog} onOpenChange={setShowEditDialog} ad={editingAd} />

      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Are you sure?</DialogTitle>
            <DialogDescription>
              This action cannot be undone. This will permanently delete the advertisement
              &quot;{deletingAd?.title}&quot;.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              disabled={isPending}
              onClick={() => setShowDeleteDialog(false)}
            >
              Cancel
            </Button>
            <Button onClick={confirmDelete} disabled={isPending} variant="destructive">
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Delete Advertisement
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
