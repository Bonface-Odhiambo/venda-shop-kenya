"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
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
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, X, Package, DollarSign, Upload } from "lucide-react";
import { formatCurrency } from "@/lib/formatters";
import * as FileUpload from "@/components/ui/file-upload";

// Category type from database
interface Category {
  id: string;
  name: string;
  description?: string;
}

interface ProductForm {
  name: string;
  description: string;
  price: string;
  moq: string;
  categoryId: string;
  images: File[];
  weight: string;
  volume: string;
  isFragile: boolean;
}

export default function NewProductPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [isLoading, setIsLoading] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [form, setForm] = useState<ProductForm>({
    name: "",
    description: "",
    price: "",
    moq: "1",
    categoryId: "",
    images: [],
    weight: "",
    volume: "",
    isFragile: false,
  });

  // Check authentication and authorization
  useEffect(() => {
    if (isPending) return;

    if (!session?.user) {
      router.push("/login?next=/products/new");
      return;
    }

    if (session.user.role !== "SELLER") {
      router.push("/become-seller");
      return;
    }

    if (session.user.sellerStatus !== "APPROVED") {
      router.push("/seller");
      return;
    }
  }, [session, isPending, router]);

  // Fetch categories on mount
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch("/api/categories");
        if (!response.ok) {
          throw new Error("Failed to fetch categories");
        }
        const data = await response.json();
        setCategories(data);
      } catch (error) {
        console.error("Failed to fetch categories:", error);
        // Fallback to empty array - user will see no categories available
        setCategories([]);
      } finally {
        setCategoriesLoading(false);
      }
    };

    fetchCategories();
  }, []);

  const handleInputChange = (field: keyof ProductForm, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // First, get presigned URLs for the images
      const imageMetadata = form.images.map((file) => ({
        filename: file.name,
        contentType: file.type,
        size: file.size,
      }));

      const presignedResponse = await fetch("/api/upload-urls", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ images: imageMetadata }),
      });

      if (!presignedResponse.ok) {
        const errorData = await presignedResponse.json();
        throw new Error(errorData.error || "Failed to get upload URLs");
      }

      const { uploadUrls } = await presignedResponse.json();

      // Upload images to S3 using presigned URLs
      const uploadedImages = [];
      for (let i = 0; i < form.images.length; i++) {
        const file = form.images[i];
        const uploadUrl = uploadUrls[i];

        const uploadResponse = await fetch(uploadUrl.presignedUrl, {
          method: "PUT",
          body: file,
          headers: {
            "Content-Type": file.type,
          },
        });

        if (!uploadResponse.ok) {
          throw new Error(`Failed to upload ${file.name}`);
        }

        uploadedImages.push({
          url: uploadUrl.url,
          name: uploadUrl.filename,
          size: file.size,
        });
      }

      // Create the product with the uploaded image URLs
      const productData = {
        name: form.name,
        description: form.description,
        price: form.price,
        moq: parseInt(form.moq) || 1,
        categoryId: form.categoryId,
        images: uploadedImages,
        weight: form.weight ? parseFloat(form.weight) : null,
        volume: form.volume ? parseFloat(form.volume) : null,
        isFragile: form.isFragile,
      };

      const response = await fetch("/api/products", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(productData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to create product");
      }

      const product = await response.json();

      // Redirect to the product page or seller dashboard
      router.push("/seller");
    } catch (error) {
      console.error("Failed to create product:", error);
      alert(
        error instanceof Error
          ? error.message
          : "Failed to create product. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const selectedCategory = categories.find((cat) => cat.id === form.categoryId);
  const priceValue = parseFloat(form.price) || 0;

  // Show loading state while checking authentication
  if (isPending) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  // Don't render form if not authenticated or authorized
  if (!session?.user || session.user.role !== "SELLER" || session.user.sellerStatus !== "APPROVED") {
    return null;
  }

  return (
    <div className="container max-w-7xl mx-auto pt-24 pb-8 px-4">
      {/* Header */}
      <div className="mb-8">
        <Link
          href="/seller"
          className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Products
        </Link>

        <div className="flex items-center gap-3 mb-2">
          <Package className="w-8 h-8 text-primary" />
          <h1 className="text-3xl font-bold">Add New Product</h1>
        </div>
        <p className="text-muted-foreground">
          Create a new product listing for your store
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Product Details */}
            <Card>
              <CardHeader>
                <CardTitle>Product Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Product Name *</Label>
                  <Input
                    id="name"
                    value={form.name}
                    onChange={(e) => handleInputChange("name", e.target.value)}
                    placeholder="Enter product name"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description *</Label>
                  <Textarea
                    id="description"
                    value={form.description}
                    onChange={(e) =>
                      handleInputChange("description", e.target.value)
                    }
                    placeholder="Describe your product..."
                    rows={4}
                    required
                  />
                  <p className="text-xs text-muted-foreground">
                    {form.description.length}/500 characters
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="price">Price *</Label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="price"
                        type="number"
                        step="0.01"
                        min="0"
                        value={form.price}
                        onChange={(e) =>
                          handleInputChange("price", e.target.value)
                        }
                        placeholder="0.00"
                        className="pl-10"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="moq">Minimum Order Quantity (MOQ) *</Label>
                    <Input
                      id="moq"
                      type="number"
                      min="1"
                      value={form.moq}
                      onChange={(e) =>
                        handleInputChange("moq", e.target.value)
                      }
                      placeholder="1"
                      required
                    />
                    <p className="text-xs text-muted-foreground">
                      Minimum number of units customers must order
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="category">Category *</Label>
                    <Select
                      value={form.categoryId}
                      onValueChange={(value) =>
                        handleInputChange("categoryId", value)
                      }
                      disabled={categoriesLoading}
                      required
                    >
                      <SelectTrigger>
                        <SelectValue
                          placeholder={
                            categoriesLoading
                              ? "Loading categories..."
                              : "Select category"
                          }
                        />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((category) => (
                          <SelectItem key={category.id} value={category.id}>
                            {category.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {categories.length === 0 && !categoriesLoading && (
                      <p className="text-sm text-muted-foreground">
                        No categories available. Please contact support.
                      </p>
                    )}
                  </div>
                </div>

                {/* Delivery Metrics */}
                <div className="pt-4 border-t">
                  <h3 className="text-lg font-semibold mb-4">Delivery Metrics</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    <strong className="text-orange-600">Required:</strong> These metrics are mandatory for calculating accurate shipping costs based on admin settings.
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="weight">Weight (kg) *</Label>
                      <Input
                        id="weight"
                        type="number"
                        step="0.1"
                        min="0.01"
                        value={form.weight}
                        onChange={(e) =>
                          handleInputChange("weight", e.target.value)
                        }
                        placeholder="e.g., 2.5"
                        required
                      />
                      <p className="text-xs text-muted-foreground">
                        Product weight in kilograms (required for delivery calculation)
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="volume">Volume (m³) *</Label>
                      <Input
                        id="volume"
                        type="number"
                        step="0.01"
                        min="0.01"
                        value={form.volume}
                        onChange={(e) =>
                          handleInputChange("volume", e.target.value)
                        }
                        placeholder="e.g., 0.05"
                        required
                      />
                      <p className="text-xs text-muted-foreground">
                        Product volume in cubic meters (required for delivery calculation)
                      </p>
                    </div>

                    <div className="space-y-2 flex flex-col justify-end">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={form.isFragile}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              isFragile: e.target.checked,
                            }))
                          }
                          className="w-4 h-4 rounded border-gray-300"
                        />
                        <span className="text-sm font-medium">Fragile Item</span>
                      </label>
                      <p className="text-xs text-muted-foreground">
                        Check if item requires special handling
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Images */}
            <Card>
              <CardHeader>
                <CardTitle>Product Images</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <FileUpload.Root
                  value={form.images}
                  onValueChange={(files) =>
                    setForm((prev) => ({ ...prev, images: files }))
                  }
                  accept="image/*"
                  maxFiles={5}
                  maxSize={5 * 1024 * 1024} // 5MB
                  multiple
                >
                  <FileUpload.Dropzone className="min-h-[200px]">
                    <Upload className="w-8 h-8 text-muted-foreground mb-2" />
                    <p className="text-sm text-muted-foreground mb-2">
                      Drag and drop images here, or click to select
                    </p>
                    <FileUpload.Trigger asChild>
                      <Button type="button" variant="outline" size="sm">
                        Choose Images
                      </Button>
                    </FileUpload.Trigger>
                    <p className="text-xs text-muted-foreground mt-2">
                      Maximum 5 images, up to 5MB each
                    </p>
                  </FileUpload.Dropzone>

                  <FileUpload.List>
                    {Array.from(form.images).map((file, index) => (
                      <FileUpload.Item
                        key={`${file.name}-${index}`}
                        value={file}
                      >
                        <FileUpload.ItemPreview />
                        <FileUpload.ItemMetadata />
                        <FileUpload.ItemDelete asChild>
                          <Button type="button" variant="destructive" size="sm">
                            <X className="w-3 h-3" />
                          </Button>
                        </FileUpload.ItemDelete>
                      </FileUpload.Item>
                    ))}
                  </FileUpload.List>
                </FileUpload.Root>
              </CardContent>
            </Card>
          </div>

          {/* Preview */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Preview</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="aspect-square bg-muted rounded-lg overflow-hidden">
                  {form.images.length > 0 ? (
                    <img
                      src={URL.createObjectURL(form.images[0])}
                      alt="Product preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Package className="w-12 h-12 text-muted-foreground" />
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <h3 className="font-semibold">
                    {form.name || "Product Name"}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {form.description ||
                      "Product description will appear here..."}
                  </p>
                  {selectedCategory && (
                    <Badge variant="secondary">{selectedCategory.name}</Badge>
                  )}
                  <p className="text-lg font-bold text-primary">
                    {priceValue > 0 ? formatCurrency(priceValue) : "$0.00"}
                  </p>
                </div>

                {form.images.length > 1 && (
                  <div className="space-y-2">
                    <p className="text-sm font-medium">
                      {form.images.length} images
                    </p>
                    <div className="flex gap-1">
                      {form.images.slice(1, 4).map((image, index) => (
                        <div
                          key={index}
                          className="w-12 h-12 bg-muted rounded overflow-hidden"
                        >
                          <img
                            src={URL.createObjectURL(image)}
                            alt={`Thumbnail ${index + 2}`}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ))}
                      {form.images.length > 4 && (
                        <div className="w-12 h-12 bg-muted rounded flex items-center justify-center text-xs">
                          +{form.images.length - 4}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Actions */}
            <Card>
              <CardContent className="pt-6">
                <div className="space-y-3">
                  <Button
                    type="submit"
                    className="w-full"
                    disabled={
                      isLoading ||
                      categoriesLoading ||
                      !form.name ||
                      !form.description ||
                      !form.price ||
                      !form.categoryId ||
                      !form.weight ||
                      !form.volume ||
                      categories.length === 0
                    }
                  >
                    {isLoading ? "Creating..." : "Create Product"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full"
                    onClick={() => router.back()}
                  >
                    Cancel
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </form>
    </div>
  );
}
