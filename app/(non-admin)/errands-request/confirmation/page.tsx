import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle, Clock, Package, Phone, MapPin } from "lucide-react";
import Link from "next/link";

export default async function ErrandsConfirmationPage({
  searchParams,
}: {
  searchParams: { requestId?: string };
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/api/auth/signin");
  }

  if (!searchParams.requestId) {
    redirect("/errands-request");
  }

  const errandsRequest = await prisma.errandsRequest.findUnique({
    where: {
      id: searchParams.requestId,
      userId: session.user.id,
    },
  });

  if (!errandsRequest) {
    redirect("/errands-request");
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <Card className="shadow-lg">
          <CardContent className="pt-8">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
                <CheckCircle className="w-10 h-10 text-green-600" />
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Request Submitted!
              </h1>
              <p className="text-gray-600">
                Your errands request has been received
              </p>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-blue-600 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-blue-900 mb-1">What's Next?</h3>
                  <ol className="list-decimal list-inside space-y-1 text-blue-800 text-sm">
                    <li>Complete the MPESA payment on your phone</li>
                    <li>We'll confirm your payment within minutes</li>
                    <li>Our team will purchase your items</li>
                    <li>We'll deliver to your location</li>
                  </ol>
                </div>
              </div>
            </div>

            <div className="space-y-4 mb-8">
              <h3 className="font-semibold text-gray-900">Request Details:</h3>
              
              <div className="flex items-start gap-3 text-sm">
                <Phone className="w-5 h-5 text-gray-400 mt-0.5" />
                <div>
                  <p className="text-gray-500">Phone Number</p>
                  <p className="font-medium">{errandsRequest.phoneNumber}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 text-sm">
                <MapPin className="w-5 h-5 text-gray-400 mt-0.5" />
                <div>
                  <p className="text-gray-500">Delivery Location</p>
                  <p className="font-medium">{errandsRequest.deliveryLocation}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 text-sm">
                <Package className="w-5 h-5 text-gray-400 mt-0.5" />
                <div>
                  <p className="text-gray-500">Shopping List</p>
                  <p className="font-medium whitespace-pre-wrap">{errandsRequest.shoppingList}</p>
                </div>
              </div>

              {errandsRequest.additionalNotes && (
                <div className="flex items-start gap-3 text-sm">
                  <Package className="w-5 h-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-gray-500">Additional Notes</p>
                    <p className="font-medium whitespace-pre-wrap">{errandsRequest.additionalNotes}</p>
                  </div>
                </div>
              )}

              <div className="pt-4 border-t">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Service Fee</span>
                  <span className="text-2xl font-bold text-green-600">KSh {errandsRequest.serviceFee}</span>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <Link href="/" className="block">
                <Button className="w-full" size="lg">
                  Continue Shopping
                </Button>
              </Link>
              <Link href="/profile" className="block">
                <Button variant="outline" className="w-full" size="lg">
                  View My Requests
                </Button>
              </Link>
            </div>

            <p className="text-xs text-center text-gray-500 mt-6">
              Request ID: {errandsRequest.id}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
