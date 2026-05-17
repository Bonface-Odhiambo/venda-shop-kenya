"use client";

import { useEffect, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { createAdvertisement, updateAdvertisement } from "../_actions/advertisements";

const adSchema = z.object({
  title: z.string().min(1, "Title is required").max(200, "Title must be 200 characters or less"),
  description: z.string().max(500, "Description must be 500 characters or less").optional(),
  imageUrl: z.string().url("Must be a valid URL"),
  linkUrl: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  placement: z.enum(["HOME_BANNER", "HOME_SIDEBAR", "PRODUCT_PAGE", "CATEGORY_PAGE", "CHECKOUT_PAGE"]),
  status: z.enum(["DRAFT", "ACTIVE", "SCHEDULED", "PAUSED", "EXPIRED"]),
  priority: z.coerce.number().min(0).max(100),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
});

type AdFormData = z.infer<typeof adSchema>;

interface AdFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  ad?: {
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
  } | null;
}

export function AdForm({ open, onOpenChange, ad }: AdFormProps) {
  const [isPending, startTransition] = useTransition();
  const isEdit = !!ad;

  const form = useForm<AdFormData>({
    resolver: zodResolver(adSchema) as any,
    defaultValues: {
      title: ad?.title || "",
      description: ad?.description || "",
      imageUrl: ad?.imageUrl || "",
      linkUrl: ad?.linkUrl || "",
      placement: (ad?.placement as any) || "HOME_BANNER",
      status: (ad?.status as any) || "DRAFT",
      priority: ad?.priority || 0,
      startDate: ad?.startDate ? new Date(ad.startDate).toISOString().split("T")[0] : "",
      endDate: ad?.endDate ? new Date(ad.endDate).toISOString().split("T")[0] : "",
    },
  });

  useEffect(() => {
    if (open && ad) {
      form.reset({
        title: ad.title,
        description: ad.description || "",
        imageUrl: ad.imageUrl,
        linkUrl: ad.linkUrl || "",
        placement: ad.placement as any,
        status: ad.status as any,
        priority: ad.priority,
        startDate: ad.startDate ? new Date(ad.startDate).toISOString().split("T")[0] : "",
        endDate: ad.endDate ? new Date(ad.endDate).toISOString().split("T")[0] : "",
      });
    } else if (open && !ad) {
      form.reset({
        title: "",
        description: "",
        imageUrl: "",
        linkUrl: "",
        placement: "HOME_BANNER",
        status: "DRAFT",
        priority: 0,
        startDate: "",
        endDate: "",
      });
    }
  }, [open, ad, form]);

  const onSubmit = async (data: AdFormData) => {
    startTransition(async () => {
      try {
        const formattedData = {
          ...data,
          startDate: data.startDate ? new Date(data.startDate) : undefined,
          endDate: data.endDate ? new Date(data.endDate) : undefined,
          linkUrl: data.linkUrl || undefined,
          description: data.description || undefined,
        };

        let result;
        if (isEdit && ad) {
          result = await updateAdvertisement(ad.id, formattedData);
        } else {
          result = await createAdvertisement(formattedData);
        }

        if (result.success) {
          toast.success(result.message);
          form.reset();
          onOpenChange(false);
        } else {
          toast.error(result.error);
        }
      } catch (error) {
        toast.error("An unexpected error occurred");
      }
    });
  };

  const handleClose = () => {
    if (!isPending) {
      form.reset();
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Advertisement" : "Create New Advertisement"}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Update the advertisement information below."
              : "Add a new advertisement to display on your platform."}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title *</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter ad title" {...field} disabled={isPending} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Enter ad description (optional)"
                      className="resize-none"
                      rows={3}
                      {...field}
                      disabled={isPending}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="imageUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Image URL *</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="https://example.com/image.jpg"
                      {...field}
                      disabled={isPending}
                    />
                  </FormControl>
                  <FormDescription>Enter the URL of the advertisement image</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="linkUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Link URL</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="https://example.com (optional)"
                      {...field}
                      disabled={isPending}
                    />
                  </FormControl>
                  <FormDescription>Where users will be redirected when clicking the ad</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="placement"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Placement *</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isPending}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select placement" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="HOME_BANNER">Home Banner</SelectItem>
                        <SelectItem value="HOME_SIDEBAR">Home Sidebar</SelectItem>
                        <SelectItem value="PRODUCT_PAGE">Product Page</SelectItem>
                        <SelectItem value="CATEGORY_PAGE">Category Page</SelectItem>
                        <SelectItem value="CHECKOUT_PAGE">Checkout Page</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status *</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isPending}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="DRAFT">Draft</SelectItem>
                        <SelectItem value="ACTIVE">Active</SelectItem>
                        <SelectItem value="SCHEDULED">Scheduled</SelectItem>
                        <SelectItem value="PAUSED">Paused</SelectItem>
                        <SelectItem value="EXPIRED">Expired</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="priority"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Priority (0-100) *</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min="0"
                      max="100"
                      placeholder="0"
                      {...field}
                      disabled={isPending}
                    />
                  </FormControl>
                  <FormDescription>Higher priority ads are shown first</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="startDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Start Date</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} disabled={isPending} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="endDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>End Date</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} disabled={isPending} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="flex justify-end space-x-2 pt-4">
              <Button type="button" variant="outline" onClick={handleClose} disabled={isPending}>
                Cancel
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isEdit ? "Update" : "Create"} Advertisement
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
