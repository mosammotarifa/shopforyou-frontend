"use client";

import React from "react";
import { ToastProvider } from "@/providers/ToastProvider";

export default function AppProviders({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ToastProvider>{children}</ToastProvider>;
}
