import { ShoppingCart } from "lucide-react";
import AdminSectionShell from "@/components/admin/AdminSectionShell";

export default function AdminOrdersPage() {
  return (
    <AdminSectionShell
      title="Orders"
      description="Track all customer orders placed across ShopForYou seller storefronts."
      searchPlaceholder="Search by order ID, customer, or store..."
      filters={["All", "Pending", "Processing", "Shipped", "Delivered", "Cancelled"]}
      stats={[
        { label: "Total Orders", value: "0", note: "All-time platform orders" },
        { label: "In Progress", value: "0", note: "Pending or processing" },
        { label: "Completed", value: "0", note: "Delivered to customers" },
      ]}
      emptyIcon={<ShoppingCart className="h-6 w-6" />}
      emptyTitle="No platform orders yet"
      emptyDescription="Once customers begin placing orders, live order timelines and payment statuses will show here."
    />
  );
}
