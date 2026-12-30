"use client";

import { useState, useTransition } from "react";
import dayjs from "dayjs";
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Paper,
} from "@mui/material";
import { setOrderStatusAction } from "@/actions/orders";
import type { OrderSummary } from "@/server/order.repository";
import { finalOrderStatuses, type OrderStatus } from "@/shared/constants/orders";
import OrderFilters from "./OrderFilters";
import OrdersTable from "./OrdersTable";

type StatusChange = { number: string; status: OrderStatus };

export default function OrdersView({ orders }: { orders: OrderSummary[] }) {
  const [statusFilter, setStatusFilter] = useState<string[]>([]);
  const [dateFilter, setDateFilter] = useState<string | null>(null);
  const [confirming, setConfirming] = useState<StatusChange | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const visibleOrders = orders.filter(
    (order) =>
      (statusFilter.length === 0 || statusFilter.includes(order.status)) &&
      (!dateFilter || dayjs(order.createdAt).format("YYYY-MM-DD") === dateFilter),
  );

  const changeStatus = ({ number, status }: StatusChange) =>
    startTransition(async () => {
      const result = await setOrderStatusAction(number, status);
      setError(result.error ?? null);
      setConfirming(null);
    });

  return (
    <>
      <h1>Order List</h1>
      <OrderFilters
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
        dateFilter={dateFilter}
        setDateFilter={setDateFilter}
        resetFilters={() => {
          setStatusFilter([]);
          setDateFilter(null);
        }}
      />

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {visibleOrders.length === 0 ? (
        <Paper sx={{ p: 4, textAlign: "center" }}>
          {orders.length === 0 ? "There are no orders yet." : "No orders match these filters."}
        </Paper>
      ) : (
        <OrdersTable
          orders={visibleOrders}
          disabled={isPending}
          onStatusChange={({ number }, status) => {
            const change = { number, status };
            if (finalOrderStatuses.includes(status)) setConfirming(change);
            else changeStatus(change);
          }}
        />
      )}

      <Dialog open={confirming !== null} onClose={() => setConfirming(null)}>
        <DialogTitle>Mark order as {confirming?.status.toLowerCase()}?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            {confirming?.status === "Cancelled" && "Its items will return to stock. "}
            The status of {confirming?.number} cannot be changed after this.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirming(null)}>Go back</Button>
          <Button
            variant="contained"
            disabled={isPending}
            onClick={() => {
              if (confirming) changeStatus(confirming);
            }}
          >
            {isPending ? "Saving..." : "Confirm"}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
