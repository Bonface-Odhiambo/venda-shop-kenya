"use client";

import React, { useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  MapPin,
  X,
  Plus,
  Loader2,
  Send,
  Search,
  ArrowLeft,
  User,
  Phone,
  Truck,
  FileText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  FileUpload,
  FileUploadDropzone,
  FileUploadItem,
  FileUploadItemDelete,
  FileUploadItemMetadata,
  FileUploadItemPreview,
  FileUploadList,
  FileUploadTrigger,
} from "@/components/ui/file-upload";
import { uploadFileToS3 } from "@/lib/upload-file";
import Link from "next/link";
import { toast } from "sonner";
import { becomeDeliveryPersonAction } from "./_actions";
import { useRouter } from "nextjs-toploader/app";
import { useGeolocation } from "@/hooks/use-geolocation";
import { PayoutMethod } from "@prisma/client";

// Hardcoded KYC document requirements - same as seller
const REQUIRED_KYC_DOCUMENTS = [
  {
    title: "KRA PIN",
    requiredExtensions: [".pdf"],
    accept: "application/pdf",
  },
  {
    title: "Business Permit",
    requiredExtensions: [".pdf"],
    accept: "application/pdf",
  },
  {
    title: "National ID Front",
    requiredExtensions: [".jpg", ".jpeg", ".png", ".pdf"],
    accept: "image/*,application/pdf",
  },
  {
    title: "National ID Back",
    requiredExtensions: [".jpg", ".jpeg", ".png", ".pdf"],
    accept: "image/*,application/pdf",
  },
  {
    title: "Certificate of Good Conduct",
    requiredExtensions: [".pdf"],
    accept: "application/pdf",
  },
];

// Zod schema for form validation
const payoutMethodEnum = Object.values(PayoutMethod);
const deliveryPersonSchema = z.object({
  locationName: z.string().min(1, "Location name is required"),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  phoneNumber: z
    .string()
    .min(10, "Phone number must be at least 10 digits")
    .regex(/^\+?[\d\s\-\(\)]+$/, "Invalid phone number format"),
  payoutMethod: z.enum(payoutMethodEnum).refine((val) => val, {
    message: "Payout method is required",
  }),
  payoutNumber: z
    .number()
    .min(10000, "Paybill/Till Number must be at least 5 digits"),
  requiredDocuments: z
    .array(
      z.object({
        title: z.string(),
        files: z
          .array(z.custom<File>())
          .min(1, "At least one file is required"),
        requiredExtensions: z.array(z.string()),
      })
    )
    .length(
      REQUIRED_KYC_DOCUMENTS.length,
      `All ${REQUIRED_KYC_DOCUMENTS.length} required documents must be uploaded`
    ),
  additionalDocuments: z
    .array(
      z.object({
        title: z.string().min(1, "Document title is required"),
        files: z
          .array(z.custom<File>())
          .min(1, "At least one file is required"),
      })
    )
    .optional(),
});

type DeliveryPersonFormData = z.infer<typeof deliveryPersonSchema>;

export default function BecomeDeliveryPersonPage() {
  const router = useRouter();

  const form = useForm<DeliveryPersonFormData>({
    resolver: zodResolver(deliveryPersonSchema),
    defaultValues: {
      locationName: "",
      latitude: 0,
      longitude: 0,
      phoneNumber: "",
      requiredDocuments: REQUIRED_KYC_DOCUMENTS.map((doc) => ({
        title: doc.title,
        files: [],
        requiredExtensions: doc.requiredExtensions,
      })),
      additionalDocuments: [],
      payoutMethod: undefined,
      payoutNumber: undefined,
    },
  });

  const {
    fields: additionalFields,
    append: appendAdditional,
    remove: removeAdditional,
  } = useFieldArray({
    control: form.control,
    name: "additionalDocuments",
  });

  // Use geolocation hook
  const { getCurrentLocation, getCoordinatesFromLocation, isLoading: isGettingLocation, error: locationError } = useGeolocation({
    onSuccess: (result) => {
      form.setValue("latitude", result.latitude);
      form.setValue("longitude", result.longitude);
      form.setValue("locationName", result.locationName);
    },
  });

  // Handle location search by name
  const handleLocationSearch = async () => {
    const locationName = form.getValues("locationName");
    if (!locationName.trim()) {
      toast.error("Please enter a location name first");
      return;
    }
    
    const result = await getCoordinatesFromLocation(locationName);
    if (result) {
      form.setValue("latitude", result.latitude);
      form.setValue("longitude", result.longitude);
      form.setValue("locationName", result.locationName);
    }
  };

  const validateFileExtension = (file: File, allowedExtensions: string[]) => {
    const fileExtension = "." + file.name.split(".").pop()?.toLowerCase();
    return allowedExtensions.includes(fileExtension);
  };

  const handleRequiredDocumentChange = (index: number, files: File[]) => {
    const document = REQUIRED_KYC_DOCUMENTS[index];
    const validFiles = files.filter((file) =>
      validateFileExtension(file, document.requiredExtensions)
    );

    if (validFiles.length !== files.length) {
      form.setError(`requiredDocuments.${index}.files`, {
        message: `Files must be one of: ${document.requiredExtensions.join(
          ", "
        )}`,
      });
    } else {
      form.clearErrors(`requiredDocuments.${index}.files`);
    }

    form.setValue(`requiredDocuments.${index}.files`, validFiles);
  };

  const handleAdditionalDocumentChange = (index: number, files: File[]) => {
    form.setValue(`additionalDocuments.${index}.files`, files);
    form.clearErrors(`additionalDocuments.${index}.files`);
  };

  const onSubmit = async (data: DeliveryPersonFormData) => {
    try {
      // Upload all documents
      const allDocuments = [
        ...data.requiredDocuments,
        ...(data.additionalDocuments || []),
      ];
      const uploadedDocuments = [];

      for (const doc of allDocuments) {
        for (const file of doc.files) {
          try {
            const result = await uploadFileToS3(file);
            if (result.success && result.data) {
              uploadedDocuments.push({
                title: doc.title,
                key: result.data.key,
                sizeBytes: result.data.sizeBytes,
                name: result.data.name,
              });
            } else {
              toast.error(`Failed to upload ${file.name}: ${result.message}`);
              return;
            }
          } catch (error) {
            toast.error(`Failed to upload ${file.name}`);
            return;
          }
        }
      }

      // Submit the form
      const result = await becomeDeliveryPersonAction({
        documents: uploadedDocuments,
        locationName: data.locationName,
        latitude: data.latitude,
        longitude: data.longitude,
        phoneNumber: data.phoneNumber,
        payoutMethod: data.payoutMethod,
        payoutNumber: data.payoutNumber,
      });

      if (result.success) {
        toast.success(result.message);
        router.push("/become-delivery-person/success");
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error("An unexpected error occurred. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20 pt-28 pb-8">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-8">
          <Link
            href="/"
            className="inline-flex items-center text-primary hover:text-primary/80 mb-4 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Link>
          <div className="flex justify-center mb-4">
            <div className="bg-primary/10 p-3 rounded-full">
              <Truck className="w-8 h-8 text-primary" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Become a Delivery Person
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Join our delivery network and start earning by delivering products
            to customers. Complete the form below to get started with your
            delivery person application.
          </p>
        </div>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          {/* Personal Information */}
          <Card className="shadow-sm border bg-card">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-lg text-card-foreground">
                <User className="w-5 h-5 text-primary" />
                Personal Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label
                  htmlFor="phoneNumber"
                  className="text-sm font-medium text-foreground"
                >
                  Phone Number *
                </Label>
                <div className="mt-1 relative">
                  <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="phoneNumber"
                    placeholder="e.g., +254700000000"
                    className="pl-10 h-11"
                    {...form.register("phoneNumber")}
                  />
                </div>
                {form.formState.errors.phoneNumber && (
                  <p className="text-destructive text-sm mt-1">
                    {form.formState.errors.phoneNumber.message}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Location Information */}
          <Card className="shadow-sm border bg-card">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-lg text-card-foreground">
                <MapPin className="w-5 h-5 text-primary" />
                Service Location
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label
                  htmlFor="locationName"
                  className="text-sm font-medium text-foreground"
                >
                  Location Name *
                </Label>
                <div className="mt-1 flex gap-2">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="locationName"
                      placeholder="e.g., Nairobi CBD, Westlands"
                      className="pl-10 h-11"
                      {...form.register("locationName")}
                    />
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={getCurrentLocation}
                    disabled={isGettingLocation}
                    className="h-11 px-4"
                  >
                    {isGettingLocation ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <MapPin className="w-4 h-4" />
                    )}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleLocationSearch}
                    disabled={isGettingLocation}
                    className="h-11 px-4"
                  >
                    {isGettingLocation ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Search className="w-4 h-4" />
                    )}
                  </Button>
                </div>
                {form.formState.errors.locationName && (
                  <p className="text-destructive text-sm mt-1">
                    {form.formState.errors.locationName.message}
                  </p>
                )}
                {locationError && (
                  <Alert className="mt-2">
                    <AlertDescription className="text-destructive">
                      {locationError.userMessage}
                    </AlertDescription>
                  </Alert>
                )}
              </div>

              {form.watch("latitude") !== 0 &&
                form.watch("longitude") !== 0 && (
                  <div className="bg-muted p-3 rounded-lg">
                    <p className="text-sm text-muted-foreground">
                      📍 Location confirmed:{" "}
                      {form.watch("latitude")?.toFixed(4)},{" "}
                      {form.watch("longitude")?.toFixed(4)}
                    </p>
                  </div>
                )}
            </CardContent>
          </Card>

          {/* Payout Information */}
          <Card className="shadow-sm border bg-card">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-lg text-card-foreground">
                <Send className="w-5 h-5 text-primary" />
                Payout Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label
                  htmlFor="payoutMethod"
                  className="text-sm font-medium text-foreground"
                >
                  Payout Method *
                </Label>
                <select
                  id="payoutMethod"
                  className="mt-1 block w-full px-3 py-2 border border-input rounded-md shadow-sm focus:ring-ring focus:border-ring h-11 bg-background text-foreground"
                  {...form.register("payoutMethod")}
                >
                  <option value="">Select payout method</option>
                  <option value="MPESA_PAYBILL">M-Pesa Paybill</option>
                  <option value="MPESA_TILL">M-Pesa Till Number</option>
                </select>
                {form.formState.errors.payoutMethod && (
                  <p className="text-destructive text-sm mt-1">
                    {form.formState.errors.payoutMethod.message}
                  </p>
                )}
              </div>

              <div>
                <Label
                  htmlFor="payoutNumber"
                  className="text-sm font-medium text-foreground"
                >
                  {form.watch("payoutMethod") === "MPESA_PAYBILL"
                    ? "Paybill Number *"
                    : "Till Number *"}
                </Label>
                <Input
                  id="payoutNumber"
                  type="number"
                  placeholder={
                    form.watch("payoutMethod") === "MPESA_PAYBILL"
                      ? "e.g., 522522"
                      : "e.g., 123456"
                  }
                  className="h-11"
                  {...form.register("payoutNumber", { valueAsNumber: true })}
                />
                {form.formState.errors.payoutNumber && (
                  <p className="text-destructive text-sm mt-1">
                    {form.formState.errors.payoutNumber.message}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Required Documents */}
          <Card className="shadow-sm border bg-card">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-lg text-card-foreground">
                <FileText className="w-5 h-5 text-primary" />
                Required Documents
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {REQUIRED_KYC_DOCUMENTS.map((doc, index) => (
                <div key={doc.title}>
                  <Label className="text-sm font-medium text-foreground">
                    {doc.title} *
                  </Label>
                  <p className="text-xs text-muted-foreground mb-2">
                    Accepted formats: {doc.requiredExtensions.join(", ")}
                  </p>
                  <FileUpload
                    value={form.watch(`requiredDocuments.${index}.files`) || []}
                    onValueChange={(files) => {
                      form.setValue(`requiredDocuments.${index}.files`, files);
                    }}
                    accept={doc.accept}
                    maxFiles={3}
                    maxSize={10 * 1024 * 1024} // 10MB
                  >
                    <FileUploadDropzone className="border-dashed border-2 border-border hover:border-primary/50 transition-colors">
                      <div className="text-center py-4">
                        <Plus className="w-8 h-8 mx-auto text-muted-foreground mb-2" />
                        <p className="text-sm text-muted-foreground">
                          Drop files here or click to upload
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Max file size: 10MB
                        </p>
                      </div>
                    </FileUploadDropzone>
                    <FileUploadList>
                      {(
                        form.watch(`requiredDocuments.${index}.files`) || []
                      ).map((file, fileIndex) => (
                        <FileUploadItem key={fileIndex} value={file}>
                          <FileUploadItemPreview />
                          <FileUploadItemMetadata />
                          <FileUploadItemDelete />
                        </FileUploadItem>
                      ))}
                    </FileUploadList>
                  </FileUpload>
                  {form.formState.errors.requiredDocuments?.[index]?.files && (
                    <p className="text-destructive text-sm mt-1">
                      {
                        form.formState.errors.requiredDocuments[index]?.files
                          ?.message
                      }
                    </p>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Additional Documents */}
          <Card className="shadow-sm border bg-card">
            <CardHeader className="pb-4 flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-lg text-card-foreground">
                <FileText className="w-5 h-5 text-primary" />
                Additional Documents (Optional)
              </CardTitle>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => appendAdditional({ title: "", files: [] })}
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Document
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {additionalFields.map((field, index) => (
                <div
                  key={field.id}
                  className="border border-border rounded-lg p-4"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <Label
                        htmlFor={`additionalDocuments.${index}.title`}
                        className="text-sm font-medium text-foreground"
                      >
                        Document Title
                      </Label>
                      <Input
                        id={`additionalDocuments.${index}.title`}
                        placeholder="e.g., Driver's License, Vehicle Registration"
                        className="mt-1 h-11"
                        {...form.register(`additionalDocuments.${index}.title`)}
                      />
                      {form.formState.errors.additionalDocuments?.[index]
                        ?.title && (
                        <p className="text-destructive text-sm mt-1">
                          {
                            form.formState.errors.additionalDocuments[index]
                              ?.title?.message
                          }
                        </p>
                      )}
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeAdditional(index)}
                      className="ml-2 text-destructive hover:text-destructive/80"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>

                  <FileUpload
                    value={
                      form.watch(`additionalDocuments.${index}.files`) || []
                    }
                    onValueChange={(files) => {
                      form.setValue(
                        `additionalDocuments.${index}.files`,
                        files
                      );
                    }}
                    accept="image/*,application/pdf"
                    maxFiles={3}
                    maxSize={10 * 1024 * 1024} // 10MB
                  >
                    <FileUploadDropzone className="border-dashed border-2 border-border hover:border-primary/50 transition-colors">
                      <div className="text-center py-4">
                        <Plus className="w-8 h-8 mx-auto text-muted-foreground mb-2" />
                        <p className="text-sm text-muted-foreground">
                          Drop files here or click to upload
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Max file size: 10MB
                        </p>
                      </div>
                    </FileUploadDropzone>
                    <FileUploadList>
                      {(
                        form.watch(`additionalDocuments.${index}.files`) || []
                      ).map((file, fileIndex) => (
                        <FileUploadItem key={fileIndex} value={file}>
                          <FileUploadItemPreview />
                          <FileUploadItemMetadata />
                          <FileUploadItemDelete />
                        </FileUploadItem>
                      ))}
                    </FileUploadList>
                  </FileUpload>
                  {form.formState.errors.additionalDocuments?.[index]
                    ?.files && (
                    <p className="text-destructive text-sm mt-1">
                      {
                        form.formState.errors.additionalDocuments[index]?.files
                          ?.message
                      }
                    </p>
                  )}
                </div>
              ))}
              {additionalFields.length === 0 && (
                <p className="text-muted-foreground text-sm italic text-center py-8">
                  No additional documents added. Click "Add Document" to include
                  optional documents.
                </p>
              )}
            </CardContent>
          </Card>

          {/* Submit Button */}
          <div className="flex justify-center pt-6">
            <Button
              type="submit"
              size="lg"
              disabled={form.formState.isSubmitting}
              className="px-8 py-3 text-lg"
            >
              {form.formState.isSubmitting ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Submitting Application...
                </>
              ) : (
                <>
                  <Send className="w-5 h-5 mr-2" />
                  Submit Application
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
