import { Alert } from "@mui/material";
import { isAdmin } from "@/lib/admin";
import { listOrders } from "@/server/order.repository";
import OrdersView from "../components/OrdersView";

/** Orders hold customer details, so the role is checked again in the database. */
async function loadOrders() {
  try {
    if (!(await isAdmin())) return { error: "You need an admin account to see orders." };
    return { orders: await listOrders() };
  } catch (error) {
    console.error("Could not load orders:", error);
    return {
      error: "Orders could not be loaded. Check the database connection and refresh the page.",
    };
  }
}

export default async function OrderPage() {
  const { orders, error } = await loadOrders();
  return orders ? <OrdersView orders={orders} /> : <Alert severity="error">{error}</Alert>;
}
