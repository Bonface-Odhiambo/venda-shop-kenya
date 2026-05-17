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
  Store,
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
import { becomeSellerAction } from "./_actions";
import { useRouter } from "nextjs-toploader/app";
import { PayoutMethod } from "@prisma/client";
import { useGeolocation } from "@/hooks/use-geolocation";

// Hardcoded KYC document requirements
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
const sellerSchema = z.object({
  storeName: z.string().min(1, "Store name is required"),
  locationName: z.string().min(1, "Location name is required"),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  phoneNumber: z
    .string()
    .min(10, "Phone number must be at least 10 digits")
    .regex(/^\+?[\d\s\-\(\)]+$/, "Invalid phone number format"),
  payoutMethod: z
    .enum(payoutMethodEnum )
    .refine((val) => val, {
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

type SellerFormData = z.infer<typeof sellerSchema>;

export default function SellerPortalPage() {
  const router = useRouter();
  
  // Use geolocation hook
  const { getCurrentLocation, getCoordinatesFromLocation, isLoading: isGettingLocation, error: locationError } = useGeolocation({
    onSuccess: (result) => {
      form.setValue("latitude", result.latitude);
      form.setValue("longitude", result.longitude);
      form.setValue("locationName", result.locationName);
    },
  });

  const form = useForm<SellerFormData>({
    resolver: zodResolver(sellerSchema),
    defaultValues: {
      storeName: "",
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

  const onSubmit = async (data: SellerFormData) => {
    console.log("Form submitted:", data);

    // upload all ffiles (concurrently to s3)
    const uploadPromises = [
      ...data.requiredDocuments.map((doc) =>
        uploadFileToS3(doc.files[0]).then((res) => ({
          title: doc.title,
          ...res,
        }))
      ),
      ...(data.additionalDocuments ?? []).map((doc) =>
        uploadFileToS3(doc.files[0]).then((res) => ({
          title: doc.title,
          ...res,
        }))
      ),
    ];

    const uploadResults = await Promise.all(uploadPromises);

    const successfulUploads = uploadResults.filter((res) => res.success);
    const failedCount = uploadResults.length - successfulUploads.length;

    if (failedCount > 0) {
      form.setError("requiredDocuments", {
        type: "manual",
        message: `Failed to upload ${failedCount} files. Please check the file formats and sizes.`,
      });

      toast.error(`Failed to upload ${failedCount} files. Please try again.`);
      return;
    }

    // only the file keys are needed for submission
    const dataToSubmit = {
      ...data,
      requiredDocuments: undefined,
      additionalDocuments: undefined,
      documents: successfulUploads
        .map((res) => ({
          title: res.title,
          key: res.data?.key!,
          sizeBytes: res.data?.sizeBytes!,
          name: res.data?.name!,
        }))
        .filter((doc) => doc.key),
    } as const;
    const result = await becomeSellerAction(dataToSubmit);

    console.log("Action result:", result);

    if (result.success) {
      toast.success(result.message);
      form.reset();

      router.replace("/become-seller/success");
    } else {
      toast.error(result.message);
      form.setError("requiredDocuments", {
        type: "manual",
        message: result.message,
      });
    }
  };

  return (
    <div className="min-h-screen" style={{ background: 'var(--gradient-hero)' }}>
      {/* Epic Hero Section */}
      <div className="relative min-h-[50vh] flex items-center justify-center overflow-hidden pt-32 pb-16 px-4">
        {/* Animated Background Blob */}
        <div className="absolute top-0 right-0 w-[600px] h-[600px] rounded-full opacity-30 floating" style={{ background: 'radial-gradient(circle, rgba(0, 230, 118, 0.3) 0%, transparent 70%)' }}></div>
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full opacity-20 floating" style={{ background: 'radial-gradient(circle, rgba(118, 255, 3, 0.3) 0%, transparent 70%)', animationDelay: '1s' }}></div>
        
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <div className="inline-block mb-6 px-4 py-2 rounded-full" style={{ background: 'var(--glass-green)', border: '1px solid rgba(0, 230, 118, 0.3)' }}>
            <span className="text-sm font-bold gradient-cta-text">🚀 START YOUR BUSINESS</span>
          </div>
          
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-black mb-6 leading-tight" style={{ animation: 'fadeInUp 1s ease-out' }}>
            <span className="gradient-cta-text">Become a Seller</span>
            <br />
            <span className="text-foreground">on Venda Shop</span>
          </h1>
          
          <p className="text-muted-foreground text-lg md:text-xl max-w-2xl mx-auto mb-8" style={{ animation: 'fadeInUp 1s ease-out 0.2s backwards' }}>
            Join our marketplace and start selling your products today. Reach thousands of customers with our platform.
          </p>
          
          <div className="flex flex-wrap gap-4 justify-center" style={{ animation: 'fadeInUp 1s ease-out 0.4s backwards' }}>
            <div className="glass-card px-6 py-4 rounded-2xl">
              <div className="text-2xl font-black gradient-text">30 min</div>
              <div className="text-sm text-muted-foreground">Fast Delivery</div>
            </div>
            <div className="glass-card px-6 py-4 rounded-2xl">
              <div className="text-2xl font-black gradient-text">0%</div>
              <div className="text-sm text-muted-foreground">Setup Fee</div>
            </div>
            <div className="glass-card px-6 py-4 rounded-2xl">
              <div className="text-2xl font-black gradient-text">24/7</div>
              <div className="text-sm text-muted-foreground">Support</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Form */}
      <div className="max-w-6xl mx-auto px-6 mb-8">
        <Card 
          className="shadow-lg border-0"
          style={{
            background: 'var(--glass-light)',
            backdropFilter: 'blur(var(--blur-strong))',
            border: '1px solid rgba(255, 255, 255, 0.5)',
            borderRadius: '2rem'
          }}
        >
          <CardContent className="p-8">
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-10">
              {/* Business Information */}
              <div className="space-y-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl" style={{ background: 'var(--glass-green)' }}>
                    <Store className="h-6 w-6" style={{ color: 'var(--color-electric-green)' }} />
                  </div>
                  <h2 className="text-2xl font-semibold">
                    Business Information
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="storeName">Business Name *</Label>
                    <Input
                      id="storeName"
                      {...form.register("storeName")}
                      placeholder="Enter your business name"
                    />
                    {form.formState.errors.storeName && (
                      <p className="text-destructive text-sm">
                        {form.formState.errors.storeName.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phoneNumber">Phone Number *</Label>
                    <Input
                      id="phoneNumber"
                      {...form.register("phoneNumber")}
                      placeholder="+254 712 345678"
                    />
                    {form.formState.errors.phoneNumber && (
                      <p className="text-destructive text-sm">
                        {form.formState.errors.phoneNumber.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <Separator />

              {/* Payout Method */}
              <div className="space-y-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl" style={{ background: 'var(--glass-green)' }}>
                    <User className="h-6 w-6" style={{ color: 'var(--color-electric-green)' }} />
                  </div>
                  <h2 className="text-2xl font-semibold">Payout Method</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="payoutMethod">
                      How do you wish to receive your funds? *
                    </Label>
                    <select
                      id="payoutMethod"
                      className="block w-full rounded-md border border-input bg-background px-3 py-2 text-base focus:outline-none focus:ring-2 focus:ring-primary"
                      {...form.register("payoutMethod")}
                    >
                      <option value="">Select Method</option>
                      {payoutMethodEnum.map((method) => (
                        <option key={method} value={method}>
                          {method
                            .replace(/_/g, " ")
                            .replace(/^MPESA /, "Mpesa ")}
                        </option>
                      ))}
                    </select>
                    {form.formState.errors.payoutMethod && (
                      <p className="text-destructive text-sm">
                        {form.formState.errors.payoutMethod.message}
                      </p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="payoutNumber">Paybill/Till Number *</Label>
                    <Input
                      id="payoutNumber"
                      type="number"
                      {...form.register("payoutNumber", {
                        valueAsNumber: true,
                      })}
                      placeholder="Enter Paybill or Till Number"
                    />
                    {form.formState.errors.payoutNumber && (
                      <p className="text-destructive text-sm">
                        {form.formState.errors.payoutNumber.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <Separator />

              {/* Location Information */}
              <div className="space-y-6">
                <div className="flex flex-col items-start gap-3">
                  <div className="p-2 rounded-xl" style={{ background: 'var(--glass-green)' }}>
                    <MapPin className="h-6 w-6" style={{ color: 'var(--color-electric-green)' }} />
                  </div>
                  <h2 className="text-2xl font-semibold">Location</h2>
                  <p className="text-muted-foreground text-sm -mt-1">
                    Location is used to determine shipping costs and delivery
                    times.
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="flex flex-wrap gap-3">
                    <Button
                      type="button"
                      onClick={getCurrentLocation}
                      disabled={isGettingLocation}
                      variant="outline"
                    >
                      {isGettingLocation ? (
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      ) : (
                        <MapPin className="h-4 w-4 mr-2" />
                      )}
                      Use Current Location
                    </Button>
                  </div>

                  {locationError && (
                    <Alert>
                      <AlertDescription className="text-destructive">
                        {locationError.userMessage}
                      </AlertDescription>
                    </Alert>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="md:col-span-2 space-y-2">
                      <Label htmlFor="locationName">Location Name *</Label>
                      <div className="flex gap-2">
                        <Input
                          id="locationName"
                          {...form.register("locationName")}
                          placeholder="Enter location name"
                          className="flex-1"
                        />
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          onClick={handleLocationSearch}
                          disabled={isGettingLocation}
                        >
                          {isGettingLocation ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Search className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                      {form.formState.errors.locationName && (
                        <p className="text-destructive text-sm">
                          {form.formState.errors.locationName.message}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="latitude">Latitude *</Label>
                      <Input
                        id="latitude"
                        type="number"
                        step="any"
                        {...form.register("latitude", {
                          valueAsNumber: true,
                        })}
                        placeholder="0.0000"
                        readOnly
                        className="bg-muted"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="longitude">Longitude *</Label>
                      <Input
                        id="longitude"
                        type="number"
                        step="any"
                        {...form.register("longitude", {
                          valueAsNumber: true,
                        })}
                        placeholder="0.0000"
                        readOnly
                        className="bg-muted"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Required Documents */}
              <div className="space-y-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl" style={{ background: 'var(--glass-green)' }}>
                    <FileText className="h-6 w-6" style={{ color: 'var(--color-electric-green)' }} />
                  </div>
                  <h2 className="text-2xl font-semibold">Required Documents</h2>
                </div>

                <p className="text-muted-foreground">
                  Please upload the following documents to verify your business
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {REQUIRED_KYC_DOCUMENTS.map((doc, index) => (
                    <div key={doc.title} className="space-y-3">
                      <div>
                        <h3 className="font-medium">{doc.title} *</h3>
                        <p className="text-sm text-muted-foreground">
                          Formats: {doc.requiredExtensions.join(", ")}
                        </p>
                      </div>

                      <FileUpload
                        value={
                          form.watch(`requiredDocuments.${index}.files`) || []
                        }
                        onValueChange={(files) =>
                          handleRequiredDocumentChange(index, files)
                        }
                        accept={doc.accept}
                        maxFiles={1}
                        maxSize={10 * 1024 * 1024}
                        multiple
                      >
                        <FileUploadDropzone className="min-h-[100px]">
                          <div className="flex flex-col items-center gap-2 text-center">
                            <FileText className="h-8 w-8 text-muted-foreground" />
                            <p className="text-sm font-medium">
                              Drop files here
                            </p>
                            <p className="text-xs text-muted-foreground">
                              Upload up to 1 file, max 10MB
                            </p>
                            <FileUploadTrigger asChild>
                              <Button variant="outline" size="sm">
                                Browse
                              </Button>
                            </FileUploadTrigger>
                          </div>
                        </FileUploadDropzone>

                        <FileUploadList>
                          {(
                            form.watch(`requiredDocuments.${index}.files`) || []
                          ).map((file, fileIndex) => (
                            <FileUploadItem key={fileIndex} value={file}>
                              <FileUploadItemPreview />
                              <FileUploadItemMetadata />
                              <FileUploadItemDelete asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-6 w-6"
                                >
                                  <X className="h-3 w-3" />
                                </Button>
                              </FileUploadItemDelete>
                            </FileUploadItem>
                          ))}
                        </FileUploadList>
                      </FileUpload>

                      {form.formState.errors.requiredDocuments?.[index]
                        ?.files && (
                        <p className="text-destructive text-sm">
                          {
                            form.formState.errors.requiredDocuments[index]
                              ?.files?.message
                          }
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Additional Documents */}
              {(additionalFields.length > 0 || true) && (
                <>
                  <Separator />
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h2 className="text-2xl font-semibold">
                        Additional Documents
                      </h2>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() =>
                          appendAdditional({ title: "", files: [] })
                        }
                        size="sm"
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        Add Document
                      </Button>
                    </div>

                    {additionalFields.length === 0 && (
                      <p className="text-muted-foreground text-center py-8">
                        No additional documents added. Click "Add Document" to
                        include optional files.
                      </p>
                    )}

                    <div className="space-y-4">
                      {additionalFields.map((field, index) => (
                        <div
                          key={field.id}
                          className="border rounded-lg p-6 space-y-4"
                        >
                          <div className="flex justify-between items-start">
                            <h3 className="font-medium">
                              Document {index + 1}
                            </h3>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => removeAdditional(index)}
                              className="hover:bg-red-50 transition-colors"
                              style={{ color: '#6B7280' }}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.color = '#EF4444';
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.color = '#6B7280';
                              }}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label>Document Title *</Label>
                              <Input
                                {...form.register(
                                  `additionalDocuments.${index}.title`
                                )}
                                placeholder="e.g., Certificate of Excellence"
                              />
                              {form.formState.errors.additionalDocuments?.[
                                index
                              ]?.title && (
                                <p className="text-destructive text-sm">
                                  {
                                    form.formState.errors.additionalDocuments[
                                      index
                                    ]?.title?.message
                                  }
                                </p>
                              )}
                            </div>

                            <div className="space-y-2">
                              <Label>Upload Files *</Label>
                              <FileUpload
                                value={
                                  form.watch(
                                    `additionalDocuments.${index}.files`
                                  ) || []
                                }
                                onValueChange={(files) =>
                                  handleAdditionalDocumentChange(index, files)
                                }
                                maxFiles={5}
                                maxSize={10 * 1024 * 1024}
                                multiple
                              >
                                <FileUploadDropzone>
                                  <div className="flex flex-col items-center gap-2">
                                    <FileText className="h-6 w-6 text-muted-foreground" />
                                    <FileUploadTrigger asChild>
                                      <Button variant="outline" size="sm">
                                        Choose Files
                                      </Button>
                                    </FileUploadTrigger>
                                  </div>
                                </FileUploadDropzone>

                                <FileUploadList>
                                  {(
                                    form.watch(
                                      `additionalDocuments.${index}.files`
                                    ) || []
                                  ).map((file, fileIndex) => (
                                    <FileUploadItem
                                      key={fileIndex}
                                      value={file}
                                    >
                                      <FileUploadItemPreview />
                                      <FileUploadItemMetadata />
                                      <FileUploadItemDelete asChild>
                                        <Button
                                          variant="ghost"
                                          size="icon"
                                          className="h-6 w-6"
                                        >
                                          <X className="h-3 w-3" />
                                        </Button>
                                      </FileUploadItemDelete>
                                    </FileUploadItem>
                                  ))}
                                </FileUploadList>
                              </FileUpload>

                              {form.formState.errors.additionalDocuments?.[
                                index
                              ]?.files && (
                                <p className="text-destructive text-sm">
                                  {
                                    form.formState.errors.additionalDocuments[
                                      index
                                    ]?.files?.message
                                  }
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {/* Submit Actions */}
              <div className="flex flex-col-reverse sm:flex-row gap-4 justify-end pt-6 border-t">
                <Button asChild type="button" variant="outline" className="rounded-xl">
                  <Link href="/">
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Cancel
                  </Link>
                </Button>
                <Button
                  type="submit"
                  disabled={form.formState.isSubmitting}
                  className="text-white font-bold px-8 py-6 rounded-2xl transition-all duration-300 hover:scale-105 border-0 relative overflow-hidden group"
                  style={{
                    background: 'var(--gradient-cta)',
                    boxShadow: '0 10px 40px rgba(0, 230, 118, 0.3)'
                  }}
                >
                  {form.formState.isSubmitting ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin mr-2 relative z-10" />
                      <span className="relative z-10">Submitting...</span>
                    </>
                  ) : (
                    <>
                      <Send className="h-5 w-5 mr-2 relative z-10" />
                      <span className="relative z-10">Submit Application</span>
                    </>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
