import { CheckCircle2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function BecomeDeliveryPersonSuccessPage() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center bg-background px-4">
      <Card className="w-full max-w-md shadow-lg border-0 bg-gradient-to-br from-primary/10 to-secondary/10">
        <CardHeader className="flex flex-col items-center gap-2">
          <CheckCircle2 className="text-emerald-500 mb-2" size={48} />
          <CardTitle className="text-2xl font-bold text-primary">
            Application Submitted!
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-4">
          <p className="text-center text-muted-foreground">
            Thank you for your interest in becoming a delivery person.
            <br />
            Your application has been submitted and is pending admin approval.
            <br />
            Once approved, you&apos;ll be able to start accepting delivery
            requests.
          </p>
          <Button asChild variant="outline" className="mt-2">
            <Link href="/">Return to Home</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
