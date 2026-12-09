import React from "react";
import CustomerSidebar from "@/components/customer/CustomerSidebar";

export default function CustomerAccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-8">
        <CustomerSidebar />
        <main className="flex-1 min-w-0 rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs sm:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
