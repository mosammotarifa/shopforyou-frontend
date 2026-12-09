import { Users } from "lucide-react";
import AdminSectionShell from "@/components/admin/AdminSectionShell";

export default function AdminUsersPage() {
  return (
    <AdminSectionShell
      title="Users"
      description="Manage registered customers, sellers, and administrator accounts."
      searchPlaceholder="Search users by name or email..."
      filters={["All", "Customer", "Seller", "Admin"]}
      stats={[
        { label: "Total Users", value: "0", note: "All Better Auth accounts" },
        { label: "Customers", value: "0", note: "Shopper accounts" },
        { label: "Sellers", value: "0", note: "Merchant accounts" },
      ]}
      emptyIcon={<Users className="h-6 w-6" />}
      emptyTitle="No user directory loaded"
      emptyDescription="Connect your admin users API endpoint to view, filter, and manage user roles and account status."
    />
  );
}
