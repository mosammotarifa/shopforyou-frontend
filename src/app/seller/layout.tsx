import React from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import SellerShell from "@/components/seller/SellerShell";
import { auth } from "@/lib/auth";

export default async function SellerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/sign-in?callbackUrl=%2Fseller%2Fdashboard");
  }

  const role = (session.user as { role?: string }).role;
  if (role !== "seller" && role !== "admin") {
    redirect("/");
  }

  return <SellerShell>{children}</SellerShell>;
}
