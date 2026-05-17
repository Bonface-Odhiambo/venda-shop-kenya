import { redirect } from "next/navigation";
import { checkAdminExists } from "./_actions/register";
import { RegisterAdminForm } from "./_components/register-admin-form";

export default async function RegisterAdminPage() {
  // Check if any admin users already exist
  const { adminExists } = await checkAdminExists();

  // If admin exists, redirect to home page
  if (adminExists) {
    redirect("/");
  }

  return <RegisterAdminForm />;
}

export const metadata = {
  title: "Register Admin - Venda",
  description: "Register the first admin account for your platform",
};
