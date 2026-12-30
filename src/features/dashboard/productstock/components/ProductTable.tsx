"use client";

import { useCallback, useMemo, useState, useTransition } from "react";
import Paper from "@mui/material/Paper";
import { DataGrid } from "@mui/x-data-grid";
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Typography,
} from "@mui/material";
import {
  addSampleProductsAction,
  deleteProductAction,
  type ProductActionState,
} from "@/actions/products";
import type { CatalogProduct } from "@/features/admin/products/constants/catalog";
import SearchBox from "@/shared/components/layouDashboard/navbar/SearchBox";
import { getColumns } from "./Colums";
import ProductDialog from "./ProductDialog";

export default function ProductTable({ products }: { products: CatalogProduct[] }) {
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<CatalogProduct | "new" | null>(null);
  const [deleting, setDeleting] = useState<CatalogProduct | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const columns = useMemo(
    () => getColumns({ onEdit: setEditing, onDelete: setDeleting }),
    [],
  );
  const closeEditor = useCallback(() => setEditing(null), []);

  const runAction = (action: () => Promise<ProductActionState>) =>
    startTransition(async () => {
      const result = await action();
      setError(result?.error ?? null);
      setDeleting(null);
    });

  const filteredProducts = products.filter((product) =>
    [product.name, product.type, product.price, product.stock]
      .join(" ")
      .toLowerCase()
      .includes(search.trim().toLowerCase()),
  );

  return (
    <>
      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 2,
          mb: 2,
        }}
      >
        <Typography variant="h5">Product Stock</Typography>
        <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 2 }}>
          <SearchBox
            value={search}
            onChange={setSearch}
            placeholder="Search products..."
          />
          <Button variant="contained" onClick={() => setEditing("new")}>
            Add product
          </Button>
        </Box>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {products.length === 0 ? (
        <Paper sx={{ p: 4, textAlign: "center" }}>
          <Typography sx={{ mb: 2 }}>There are no products yet.</Typography>
          <Button
            variant="outlined"
            disabled={isPending}
            onClick={() => runAction(addSampleProductsAction)}
          >
            {isPending ? "Adding..." : "Add sample products"}
          </Button>
        </Paper>
      ) : (
        <Paper sx={{ width: "100%", p: 2 }}>
          <DataGrid
            rows={filteredProducts}
            columns={columns}
            hideFooter={filteredProducts.length <= 100}
            disableRowSelectionOnClick
            rowHeight={80}
          />
        </Paper>
      )}

      {editing && (
        <ProductDialog
          product={editing === "new" ? null : editing}
          onClose={closeEditor}
        />
      )}

      <Dialog open={deleting !== null} onClose={() => setDeleting(null)}>
        <DialogTitle>Delete product?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            {deleting?.name} will be removed from the store. This cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleting(null)}>Cancel</Button>
          <Button
            color="error"
            variant="contained"
            disabled={isPending}
            onClick={() => {
              if (deleting) runAction(() => deleteProductAction(deleting.id));
            }}
          >
            {isPending ? "Deleting..." : "Delete"}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
