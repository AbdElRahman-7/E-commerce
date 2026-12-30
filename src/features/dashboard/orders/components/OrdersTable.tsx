"use client";
import dayjs from "dayjs";
import {
  MenuItem,
  Paper,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import type { OrderSummary } from "@/server/order.repository";
import {
  finalOrderStatuses,
  orderStatuses,
  shippingCountries,
  type OrderStatus,
} from "@/shared/constants/orders";

const headers = ["Order", "Customer", "Address", "Items", "Date", "Total", "Status"];

const statusStyles: Record<OrderStatus, { backgroundColor: string; color: string }> = {
  Processing: { backgroundColor: "#F3E8FF", color: "#7E22CE" },
  Shipped: { backgroundColor: "#DBEAFE", color: "#1D4ED8" },
  Completed: { backgroundColor: "#DCFCE7", color: "#166534" },
  Cancelled: { backgroundColor: "#FEE2E2", color: "#B91C1C" },
};

type OrdersTableProps = {
  orders: OrderSummary[];
  disabled: boolean;
  onStatusChange: (order: OrderSummary, status: OrderStatus) => void;
};

export default function OrdersTable({ orders, disabled, onStatusChange }: OrdersTableProps) {
  return (
    <TableContainer component={Paper}>
      <Table sx={{ minWidth: 900 }} aria-label="Orders">
        <TableHead>
          <TableRow>
            {headers.map((header) => (
              <TableCell key={header} sx={{ textTransform: "uppercase" }}>
                {header}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {orders.map((order) => {
            const { customer, address } = order;
            const fullAddress = [
              address.street,
              address.city,
              address.region,
              address.postalCode,
              shippingCountries[address.country],
            ];
            return (
              <TableRow key={order.number} sx={{ verticalAlign: "top" }}>
                <TableCell sx={{ whiteSpace: "nowrap" }}>{order.number}</TableCell>
                <TableCell>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {customer.name}
                  </Typography>
                  <Typography variant="caption" component="div">{customer.phone}</Typography>
                  <Typography variant="caption" component="div">{customer.email}</Typography>
                </TableCell>
                <TableCell>{fullAddress.filter(Boolean).join(", ")}</TableCell>
                <TableCell>
                  {order.items.map((item, index) => (
                    <div key={index}>
                      {item.quantity} × {item.name} ({item.size})
                    </div>
                  ))}
                </TableCell>
                <TableCell sx={{ whiteSpace: "nowrap" }}>
                  {dayjs(order.createdAt).format("DD MMM YYYY")}
                </TableCell>
                <TableCell>${order.total.toFixed(2)}</TableCell>
                <TableCell>
                  <Select
                    size="small"
                    value={order.status}
                    disabled={disabled || finalOrderStatuses.includes(order.status)}
                    onChange={(event) => onStatusChange(order, event.target.value)}
                    slotProps={{ input: { "aria-label": `Status of ${order.number}` } }}
                    sx={{
                      ...statusStyles[order.status],
                      fontSize: 13,
                      "& .Mui-disabled": {
                        WebkitTextFillColor: statusStyles[order.status].color,
                      },
                    }}
                  >
                    {orderStatuses.map((status) => (
                      <MenuItem key={status} value={status}>
                        {status}
                      </MenuItem>
                    ))}
                  </Select>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
