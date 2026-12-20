import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export default async function DashboardRedirectPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/sign-in?callbackUrl=%2Fdashboard");
  }

  const role = (session.user as { role?: string }).role;
  if (role === "admin") {
    redirect("/admin/dashboard");
  }
  if (role === "seller") {
    redirect("/seller/dashboard");
  }

  redirect("/account");
}
