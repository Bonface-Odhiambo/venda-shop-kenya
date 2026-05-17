"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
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
import {
  ArrowLeft,
  X,
  Package,
  DollarSign,
  Edit3,
  Upload,
  Trash2,
} from "lucide-react";
import { formatCurrency } from "@/lib/formatters";
import * as FileUpload from "@/components/ui/file-upload";
import { toast } from "sonner";

interface ProductForm {
  name: string;
  description: string;
  price: string;
  categoryId: string;
  images: File[];
  existingImages: { id: string; url: string; name: string }[];
}

interface EditProductFormProps {
  product: {
    id: string;
    name: string;
    slug: string;
    description: string;
    price: number;
    categoryId: string;
    images: Array<{
      id: string;
      url: string;
      name: string;
    }>;
    category: {
      id: string;
      name: string;
    };
    seller: {
      id: string;
      name: string;
      email: string;
    };
  };
  categories: Array<{
    id: string;
    name: string;
    description?: string | null;
  }>;
}

export default function EditProductForm({
  product,
  categories,
}: EditProductFormProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [form, setForm] = useState<ProductForm>({
    name: product.name,
    description: product.description,
    price: product.price.toString(),
    categoryId: product.categoryId,
    images: [],
    existingImages: product.images,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (
      !form.name.trim() ||
      !form.description.trim() ||
      !form.price.trim() ||
      !form.categoryId
    ) {
      toast.error("Please fill in all required fields");
      return;
    }

    const price = parseFloat(form.price);
    if (isNaN(price) || price <= 0) {
      toast.error("Please enter a valid price");
      return;
    }

    setIsLoading(true);

    try {
      // Create FormData for file upload
      const formData = new FormData();
      formData.append("name", form.name);
      formData.append("description", form.description);
      formData.append("price", price.toString());
      formData.append("categoryId", form.categoryId);
      formData.append("productId", product.id);

      // Add existing images that should be kept
      formData.append("existingImages", JSON.stringify(form.existingImages));

      // Add new images
      form.images.forEach((image, index) => {
        formData.append(`images`, image);
      });

      const response = await fetch(`/api/products/${product.id}`, {
        method: "PUT",
        body: formData,
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(error || "Failed to update product");
      }

      const updatedProduct = await response.json();
      toast.success("Product updated successfully!");

      // Redirect to the product page
      router.push(`/products/${updatedProduct.slug}`);
    } catch (error) {
      console.error("Error updating product:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to update product"
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (field: keyof ProductForm, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleImageUpload = (files: File[]) => {
    setForm((prev) => ({ ...prev, images: [...prev.images, ...files] }));
  };

  const removeNewImage = (index: number) => {
    setForm((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
  };

  const removeExistingImage = (imageId: string) => {
    setForm((prev) => ({
      ...prev,
      existingImages: prev.existingImages.filter((img) => img.id !== imageId),
    }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link href={`/products/${product.slug}`}>
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Product
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center">
              <Edit3 className="h-6 w-6 mr-2" />
              Edit Product
            </h1>
            <p className="text-gray-600">Update your product information</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Product Information */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Package className="h-5 w-5 mr-2" />
                  Product Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="name">Product Name *</Label>
                  <Input
                    id="name"
                    value={form.name}
                    onChange={(e) => handleInputChange("name", e.target.value)}
                    placeholder="Enter product name"
                    required
                  />
                </div>

                <div>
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
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="price">Price (KES) *</Label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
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

                  <div>
                    <Label htmlFor="category">Category *</Label>
                    <Select
                      value={form.categoryId}
                      onValueChange={(value) =>
                        handleInputChange("categoryId", value)
                      }
                      required
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select a category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((category) => (
                          <SelectItem key={category.id} value={category.id}>
                            {category.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Images */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Upload className="h-5 w-5 mr-2" />
                  Product Images
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Existing Images */}
                {form.existingImages.length > 0 && (
                  <div>
                    <Label>Current Images</Label>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-2">
                      {form.existingImages.map((image) => (
                        <div key={image.id} className="relative group">
                          <img
                            src={image.url}
                            alt={image.name}
                            className="w-full h-32 object-cover rounded-lg border"
                          />
                          <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={() => removeExistingImage(image.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* New Images */}
                {form.images.length > 0 && (
                  <div>
                    <Label>New Images to Upload</Label>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-2">
                      {form.images.map((image, index) => (
                        <div key={index} className="relative group">
                          <img
                            src={URL.createObjectURL(image)}
                            alt={image.name}
                            className="w-full h-32 object-cover rounded-lg border"
                          />
                          <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={() => removeNewImage(index)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* File Upload */}
                <FileUpload.FileUpload
                  multiple
                  accept="image/*"
                  onValueChange={handleImageUpload}
                  className="w-full"
                >
                  <FileUpload.FileUploadDropzone className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
                    <FileUpload.FileUploadTrigger asChild>
                      <Button type="button" variant="outline">
                        <Upload className="h-4 w-4 mr-2" />
                        Add Images
                      </Button>
                    </FileUpload.FileUploadTrigger>
                    <p className="text-sm text-gray-600 mt-2">
                      Click to browse or drag and drop images here
                    </p>
                  </FileUpload.FileUploadDropzone>
                </FileUpload.FileUpload>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Current Product Info */}
            <Card>
              <CardHeader>
                <CardTitle>Current Product</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <Label className="text-sm text-gray-600">Name</Label>
                  <p className="font-medium">{product.name}</p>
                </div>
                <div>
                  <Label className="text-sm text-gray-600">Current Price</Label>
                  <p className="font-medium">{formatCurrency(product.price)}</p>
                </div>
                <div>
                  <Label className="text-sm text-gray-600">Category</Label>
                  <Badge variant="secondary">{product.category.name}</Badge>
                </div>
                <div>
                  <Label className="text-sm text-gray-600">Seller</Label>
                  <p className="text-sm">{product.seller.name}</p>
                </div>
              </CardContent>
            </Card>

            {/* Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? "Updating..." : "Update Product"}
                </Button>

                <Link href={`/products/${product.slug}`} className="block">
                  <Button type="button" variant="outline" className="w-full">
                    Cancel
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </form>
    </div>
  );
}
