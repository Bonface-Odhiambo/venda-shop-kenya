import { prisma } from "@/lib/prisma";
import { AdminSettings } from "../_components/admin-settings";

export default async function SettingsPage() {
  const globalSettings = await prisma.globalSettings.findFirst();
  const deliverySettings = await prisma.deliverySettings.findFirst();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Admin Settings</h1>
        <p className="text-gray-600 mt-2">Configure global platform settings</p>
      </div>

      <AdminSettings
        globalSettings={globalSettings}
        deliverySettings={deliverySettings}
      />
    </div>
  );
}
