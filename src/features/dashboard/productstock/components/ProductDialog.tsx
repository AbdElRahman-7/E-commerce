"use client";

import { useActionState, useEffect } from "react";
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  TextField,
} from "@mui/material";
import { saveProductAction } from "@/actions/products";
import { submitWithoutReset } from "@/shared/utils/submitWithoutReset";
import type { CatalogProduct } from "@/features/admin/products/constants/catalog";
import { productTags } from "@/server/product.validation";

type ProductDialogProps = {
  product: CatalogProduct | null;
  onClose: () => void;
};

export default function ProductDialog({ product, onClose }: ProductDialogProps) {
  const [state, formAction, isPending] = useActionState(
    saveProductAction.bind(null, product?.id ?? null),
    null,
  );

  useEffect(() => {
    if (state?.success) onClose();
  }, [state, onClose]);

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm">
      <form onSubmit={submitWithoutReset(formAction)}>
        <DialogTitle>{product ? "Edit product" : "Add product"}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            {state?.error && <Alert severity="error">{state.error}</Alert>}
            <TextField name="name" label="Name" defaultValue={product?.name} required />
            <TextField name="type" label="Type" defaultValue={product?.type} required />
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <TextField
                name="price"
                label="Price"
                type="number"
                defaultValue={product?.price}
                slotProps={{ htmlInput: { min: 0.01, step: 0.01 } }}
                required
                fullWidth
              />
              <TextField
                name="stock"
                label="Stock"
                type="number"
                defaultValue={product?.stock ?? 0}
                slotProps={{ htmlInput: { min: 0, step: 1 } }}
                required
                fullWidth
              />
            </Stack>
            <TextField
              name="img"
              label="Image"
              defaultValue={product?.img}
              helperText="A path such as /home.jpg or an images.unsplash.com link"
              required
            />
            <TextField
              name="tags"
              label="Categories"
              select
              defaultValue={product?.tags ?? []}
              slotProps={{ select: { multiple: true } }}
            >
              {productTags.map((tag) => (
                <MenuItem key={tag} value={tag}>
                  {tag}
                </MenuItem>
              ))}
            </TextField>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="contained" disabled={isPending}>
            {isPending ? "Saving..." : "Save"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
