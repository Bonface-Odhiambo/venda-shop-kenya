import { Shield, Loader2 } from "lucide-react";

export default function Loading() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="mx-auto h-12 w-12 flex items-center justify-center rounded-full bg-purple-100 mb-4">
          <Shield className="h-6 w-6 text-purple-600" />
        </div>
        <Loader2 className="h-8 w-8 animate-spin mx-auto text-purple-600 mb-4" />
        <h2 className="text-lg font-medium text-gray-900">
          Checking Admin Status
        </h2>
        <p className="text-sm text-gray-500">
          Please wait while we verify the system...
        </p>
      </div>
    </div>
  );
}
