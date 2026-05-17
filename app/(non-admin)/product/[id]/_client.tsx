"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  ArrowLeft,
  Star,
  Package,
  Store,
  ChevronLeft,
  ChevronRight,
  ShoppingCart,
} from "lucide-react";
import { formatCurrency } from "@/lib/formatters";
import { getProxiedImageUrl } from "@/lib/get-image-url";
import { File, Product, ProductCategory, ProductReview, User } from "@prisma/client";
import dynamic from "next/dynamic";
import { AddToCartButtonLoading } from "../../_components/add-to-cart-button";

const AddToCartButton = dynamic(
  () =>
    import("../../_components/add-to-cart-button").then(
      (mod) => mod.AddToCartButton
    ),
  {
    ssr: false,
    loading: () => <AddToCartButtonLoading />,
  }
);

type ProductWithRelations = Product & {
  images: File[];
  category: ProductCategory;
  seller: {
    id: string;
    name: string;
    storeName: string | null;
    email: string;
  };
  productReviews: (ProductReview & {
    user: {
      id: string;
      name: string;
      image: string | null;
    };
  })[];
};

interface Props {
  product: ProductWithRelations;
  avgRating: number;
  reviewCount: number;
  hasPurchased: boolean;
  hasReviewed: boolean;
  orderItemId: string | null;
  currentUserId?: string;
}

export default function ProductDetailClient({
  product,
  avgRating,
  reviewCount,
  hasPurchased,
  hasReviewed,
  orderItemId,
  currentUserId,
}: Props) {
  const router = useRouter();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const handlePrevImage = () => {
    setCurrentImageIndex((prev) =>
      prev === 0 ? product.images.length - 1 : prev - 1
    );
  };

  const handleNextImage = () => {
    setCurrentImageIndex((prev) =>
      prev === product.images.length - 1 ? 0 : prev + 1
    );
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!orderItemId) {
      alert("Unable to submit review. Please contact support.");
      return;
    }

    setIsSubmittingReview(true);

    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          productId: product.id,
          orderItemId,
          rating,
          comment: comment.trim() || null,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to submit review");
      }

      alert("Thank you for your review!");
      setShowReviewForm(false);
      router.refresh();
    } catch (error: any) {
      alert(error.message || "Failed to submit review. Please try again.");
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const renderStars = (rating: number, size: "sm" | "lg" = "sm") => {
    const sizeClass = size === "lg" ? "w-6 h-6" : "w-4 h-4";
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`${sizeClass} ${
              star <= rating
                ? "fill-yellow-400 text-yellow-400"
                : "text-gray-300"
            }`}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-orange-50">
      <div className="container mx-auto px-4 py-8">
        {/* Back Button */}
        <Button
          variant="ghost"
          onClick={() => router.back()}
          className="mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Products
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          {/* Image Gallery */}
          <Card>
            <CardContent className="p-6">
              <div className="relative aspect-square bg-muted rounded-lg overflow-hidden mb-4">
                {product.images.length > 0 ? (
                  <>
                    <Image
                      src={getProxiedImageUrl(
                        product.images[currentImageIndex]?.url
                      )}
                      alt={product.name}
                      fill
                      className="object-contain p-4"
                      priority
                    />

                    {/* Navigation Arrows */}
                    {product.images.length > 1 && (
                      <>
                        <button
                          onClick={handlePrevImage}
                          className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white p-2 rounded-full shadow-lg transition-all"
                        >
                          <ChevronLeft className="w-5 h-5" />
                        </button>
                        <button
                          onClick={handleNextImage}
                          className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white p-2 rounded-full shadow-lg transition-all"
                        >
                          <ChevronRight className="w-5 h-5" />
                        </button>
                      </>
                    )}

                    {/* Image Counter */}
                    {product.images.length > 1 && (
                      <div className="absolute bottom-4 right-4 bg-black/70 text-white px-3 py-1 rounded-full text-sm">
                        {currentImageIndex + 1} / {product.images.length}
                      </div>
                    )}
                  </>
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <Package className="w-24 h-24 text-muted-foreground" />
                  </div>
                )}
              </div>

              {/* Thumbnail Strip */}
              {product.images.length > 1 && (
                <div className="flex gap-2 overflow-x-auto">
                  {product.images.map((image, index) => (
                    <button
                      key={image.id}
                      onClick={() => setCurrentImageIndex(index)}
                      className={`relative w-20 h-20 flex-shrink-0 rounded-lg overflow-hidden border-2 transition-all ${
                        index === currentImageIndex
                          ? "border-orange-500"
                          : "border-transparent hover:border-gray-300"
                      }`}
                    >
                      <Image
                        src={getProxiedImageUrl(image.url)}
                        alt={`${product.name} ${index + 1}`}
                        fill
                        className="object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Product Info */}
          <div className="space-y-6">
            <div>
              <Badge variant="secondary" className="mb-2">
                {product.category.name}
              </Badge>
              <h1 className="text-3xl font-bold mb-2">{product.name}</h1>
              
              {/* Rating */}
              <div className="flex items-center gap-2 mb-4">
                {renderStars(Math.round(avgRating))}
                <span className="text-sm text-muted-foreground">
                  {avgRating > 0 ? avgRating.toFixed(1) : "No ratings yet"} (
                  {reviewCount} {reviewCount === 1 ? "review" : "reviews"})
                </span>
              </div>

              <p className="text-4xl font-bold text-orange-600 mb-4">
                {formatCurrency(product.price)}
              </p>

              <p className="text-muted-foreground mb-6">
                {product.description}
              </p>

              {/* Seller Info */}
              <Card className="mb-6">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <Store className="w-5 h-5 text-orange-600" />
                    <div>
                      <p className="font-semibold">
                        {product.seller.storeName || product.seller.name}
                      </p>
                      <p className="text-sm text-muted-foreground">Seller</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Product Details */}
              <div className="space-y-2 mb-6">
                <div className="flex justify-between py-2 border-b">
                  <span className="text-muted-foreground">MOQ</span>
                  <span className="font-semibold">{product.moq} units</span>
                </div>
                {product.weight && (
                  <div className="flex justify-between py-2 border-b">
                    <span className="text-muted-foreground">Weight</span>
                    <span className="font-semibold">{product.weight} kg</span>
                  </div>
                )}
                {product.volume && (
                  <div className="flex justify-between py-2 border-b">
                    <span className="text-muted-foreground">Volume</span>
                    <span className="font-semibold">{product.volume} m³</span>
                  </div>
                )}
                {product.isFragile && (
                  <div className="flex justify-between py-2 border-b">
                    <span className="text-muted-foreground">Fragile</span>
                    <Badge variant="destructive">Handle with care</Badge>
                  </div>
                )}
              </div>
            </div>

            {/* Add to Cart */}
            <AddToCartButton
              item={{
                id: product.id,
                price: product.price,
                name: product.name,
                image: getProxiedImageUrl(product.images[0]?.url),
                description: product.description,
              }}
              minOrderAmountWholeSale={5000}
            />
          </div>
        </div>

        {/* Reviews Section */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">Customer Reviews</h2>
              
              {/* Show review button only if user has purchased and hasn't reviewed */}
              {hasPurchased && !hasReviewed && !showReviewForm && (
                <Button onClick={() => setShowReviewForm(true)}>
                  Write a Review
                </Button>
              )}
            </div>

            {/* Review Form */}
            {showReviewForm && (
              <Card className="mb-6 border-orange-200">
                <CardContent className="p-6">
                  <form onSubmit={handleSubmitReview} className="space-y-4">
                    <div>
                      <Label>Rating *</Label>
                      <div className="flex gap-2 mt-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setRating(star)}
                            className="transition-transform hover:scale-110"
                          >
                            <Star
                              className={`w-8 h-8 ${
                                star <= rating
                                  ? "fill-yellow-400 text-yellow-400"
                                  : "text-gray-300"
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="comment">Your Review (Optional)</Label>
                      <Textarea
                        id="comment"
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="Share your experience with this product..."
                        rows={4}
                        maxLength={500}
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        {comment.length}/500 characters
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        type="submit"
                        disabled={isSubmittingReview}
                      >
                        {isSubmittingReview ? "Submitting..." : "Submit Review"}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setShowReviewForm(false)}
                        disabled={isSubmittingReview}
                      >
                        Cancel
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            )}

            {/* Reviews List */}
            {product.productReviews.length > 0 ? (
              <div className="space-y-4">
                {product.productReviews.map((review) => (
                  <Card key={review.id}>
                    <CardContent className="p-4">
                      <div className="flex items-start gap-4">
                        <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center flex-shrink-0">
                          <span className="font-semibold text-orange-600">
                            {review.user.name.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-2">
                            <div>
                              <p className="font-semibold">{review.user.name}</p>
                              {renderStars(review.rating)}
                            </div>
                            <span className="text-sm text-muted-foreground">
                              {new Date(review.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          {review.comment && (
                            <p className="text-muted-foreground">{review.comment}</p>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                <Star className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No reviews yet. Be the first to review this product!</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
