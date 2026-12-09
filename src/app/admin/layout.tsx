import React from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import AdminSidebar from "@/components/admin/AdminSidebar";
import { auth } from "@/lib/auth";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/sign-in?callbackUrl=%2Fadmin%2Fdashboard");
  }

  const role = (session.user as { role?: string }).role;
  if (role !== "admin") {
    redirect("/");
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#fafaf9] text-zinc-900 lg:flex-row">
      <AdminSidebar />
      <div className="flex flex-1 flex-col min-w-0">
        <header className="hidden h-16 items-center justify-between border-b border-zinc-200 bg-white/95 px-6 backdrop-blur-md lg:flex lg:px-8">
          <h1 className="text-base font-semibold text-zinc-950">
            Admin Dashboard
          </h1>
          <span className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
            Administrator Workspace
          </span>
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
