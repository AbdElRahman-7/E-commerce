"use client";

import { useActionState, useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Divider,
  Grid,
  MenuItem,
  TextField,
  Typography,
  type TextFieldProps,
} from "@mui/material";
import EastIcon from "@mui/icons-material/East";
import ArrowRightAltIcon from "@mui/icons-material/ArrowRightAlt";
import { nanoid } from "@reduxjs/toolkit";
import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";
import { placeOrderAction } from "@/actions/orders";
import { shippingCountries } from "@/shared/constants/orders";
import { submitWithoutReset } from "@/shared/utils/submitWithoutReset";
import { RootState } from "@/store";
import { clearCart, getCartTotals, updatePrices } from "@/store/cartSlice";

const fieldStyles = {
  "& .MuiOutlinedInput-root": {
    borderRadius: 0,
    "& fieldset": { borderColor: "#E5E7EB" },
    "&:hover fieldset": { borderColor: "#000" },
    "&.Mui-focused fieldset": { borderColor: "#000", borderWidth: "1px" },
  },
  "& .MuiInputBase-input": { fontSize: "14px", color: "#000" },
};

const CheckoutField = (props: TextFieldProps) => (
  <TextField fullWidth required size="small" sx={fieldStyles} {...props} />
);

function OrderConfirmation({ number, total }: { number: string; total: number }) {
  // The form was much taller, so the page would otherwise stay scrolled past this message.
  useEffect(() => window.scrollTo({ top: 0 }), []);

  return (
    <Box role="status" sx={{ px: 2, py: { xs: 8, md: 12 }, textAlign: "center" }}>
      <Typography variant="h3" component="h1" sx={{ fontWeight: 900, mb: 2 }}>
        ORDER PLACED
      </Typography>
      <Typography sx={{ mb: 1 }}>
        Your order number is <strong>{number}</strong>. Keep it for any questions.
      </Typography>
      <Typography sx={{ color: "#6B7280", mb: 4 }}>
        You will pay ${total.toFixed(2)} in cash on delivery.
      </Typography>
      <Link href="/products">Continue shopping</Link>
    </Box>
  );
}

export default function Checkout() {
  const cartItems = useSelector((state: RootState) => state.cart.items);

  const dispatch = useDispatch();
  // One id per visit to this page, so a repeated request cannot create a second order.
  const [checkoutId] = useState(() => nanoid(24));
  const [state, formAction, isPending] = useActionState(placeOrderAction, null);

  const { subtotal, shipping, total } = getCartTotals(cartItems);

  const submitOrder = (formData: FormData) => {
    formData.set("checkoutId", checkoutId);
    formData.set("expectedTotal", String(total));
    formData.set(
      "items",
      JSON.stringify(
        cartItems.map(({ product, size, color, quantity }) => ({
          productId: product.id,
          size,
          color,
          quantity,
        })),
      ),
    );
    formAction(formData);
  };

  useEffect(() => {
    if (state?.order) dispatch(clearCart());
    if (state?.prices) dispatch(updatePrices(state.prices));
  }, [state, dispatch]);

  if (state?.order) return <OrderConfirmation {...state.order} />;

  return (
    <Box sx={{ p: { xs: 1.5, sm: 2, md: 5 }, maxWidth: "1200px", margin: "0 auto", width: "100%" }}>
      
      <Box
        sx={{ mb: 4, cursor: "pointer", display: "inline-block" }}
        onClick={() => window.history.back()}
      >
        <ArrowRightAltIcon sx={{ transform: "rotate(180deg)", fontSize: "32px" }} />
      </Box>

      
      <Typography variant="h3" sx={{ fontWeight: 900, color: "#000", mb: 6, letterSpacing: "-1px" }}>
        CHECKOUT
      </Typography>

      <Grid container spacing={8}>
        <Grid size={{ xs: 12, md: 7 }}>
          <form onSubmit={submitWithoutReset(submitOrder)}>
            {state?.error && (
              <Alert severity="error" sx={{ mb: 3 }}>
                {state.error}
              </Alert>
            )}

            <Typography sx={{ fontSize: "13px", fontWeight: 800, mb: 2 }}>CONTACT INFO</Typography>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mb: 5 }}>
              <CheckoutField name="email" label="Email" type="email" autoComplete="email" />
              <CheckoutField name="phone" label="Phone" type="tel" autoComplete="tel" />
            </Box>

            <Typography sx={{ fontSize: "13px", fontWeight: 800, mb: 2 }}>SHIPPING ADDRESS</Typography>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mb: 5 }}>
              <Box sx={{ display: "flex", gap: 2, flexDirection: { xs: "column", sm: "row" } }}>
                <CheckoutField name="firstName" label="First Name" autoComplete="given-name" />
                <CheckoutField name="lastName" label="Last Name" autoComplete="family-name" />
              </Box>
              <CheckoutField name="country" label="Country" select defaultValue="">
                {Object.entries(shippingCountries).map(([code, name]) => (
                  <MenuItem key={code} value={code}>
                    {name}
                  </MenuItem>
                ))}
              </CheckoutField>
              <CheckoutField
                name="region"
                label="State / Region (optional)"
                autoComplete="address-level1"
                required={false}
              />
              <CheckoutField name="street" label="Address" autoComplete="street-address" />
              <Box sx={{ display: "flex", gap: 2, flexDirection: { xs: "column", sm: "row" } }}>
                <CheckoutField name="city" label="City" autoComplete="address-level2" />
                <CheckoutField
                  name="postalCode"
                  label="Postal Code (optional)"
                  autoComplete="postal-code"
                  required={false}
                />
              </Box>
            </Box>

            <Typography sx={{ fontSize: "13px", fontWeight: 800, mb: 1 }}>PAYMENT</Typography>
            <Typography sx={{ fontSize: "14px", color: "#6B7280" }}>
              Cash on delivery. You pay when the order arrives.
            </Typography>

            <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 3 }}>
              <Button
                type="submit"
                disabled={isPending || cartItems.length === 0}
                endIcon={<EastIcon />}
                sx={{
                  backgroundColor: "#111",
                  color: "#fff",
                  fontWeight: 800,
                  fontSize: "14px",
                  borderRadius: 0,
                  px: 5,
                  py: 1.5,
                  textTransform: "none",
                  "&:hover": { backgroundColor: "#333" },
                  "&.Mui-disabled": { backgroundColor: "#E5E7EB", color: "#6B7280" },
                }}
              >
                {isPending ? "Placing order..." : "Place order"}
              </Button>
            </Box>
          </form>
        </Grid>

        <Grid size={{ xs: 12, md: 5 }}>
          <Box
            sx={{
              backgroundColor: "#F8F8F8", 
              border: "1px solid #E5E7EB",
              p: { xs: 3, md: 4 },
            }}
          >
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 4 }}>
              <Typography sx={{ fontSize: "14px", fontWeight: 800 }}>YOUR ORDER</Typography>
              <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                <Typography sx={{ fontSize: "14px", fontWeight: 800, color: "#1D4ED8" }}>({cartItems.length})</Typography>
                <Link href="/cart" style={{ textDecoration: "none" }}>
                  <Typography sx={{ fontSize: "12px", fontWeight: 700, color: "#1A1A1A", textDecoration: "underline", cursor: "pointer", "&:hover": { color: "#6B7280" } }}>
                    View Cart
                  </Typography>
                </Link>
              </Box>
            </Box>

            {cartItems.length === 0 ? (
              <Typography sx={{ fontSize: "13px", color: "#6B7280", mb: 4, textAlign: "center" }}>
                Your cart is empty.
              </Typography>
            ) : (
              <Box sx={{ display: "flex", flexDirection: "column", gap: 3, mb: 4 }}>
                {cartItems.map(({ key, product, size, quantity }) => (
                  <Box key={key} sx={{ display: "flex", gap: 2 }}>
                    <Box
                      component="img"
                      src={product.imageUrl}
                      alt={product.name}
                      sx={{ width: "80px", height: "100px", objectFit: "cover", backgroundColor: "#E5E7EB", flexShrink: 0 }}
                    />

                    <Box sx={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                      <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                        <Box>
                          <Typography sx={{ fontSize: "13px", fontWeight: 600, color: "#000" }}>{product.name}</Typography>
                          <Typography sx={{ fontSize: "12px", color: "#6B7280" }}>Size {size}</Typography>
                        </Box>
                        <Link href="/cart" style={{ textDecoration: "none" }}>
                          <Typography sx={{ fontSize: "12px", fontWeight: 600, cursor: "pointer", textDecoration: "underline", color: "#000", "&:hover": { color: "#6B7280" } }}>
                            Change
                          </Typography>
                        </Link>
                      </Box>

                      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
                        <Typography sx={{ fontSize: "13px", fontWeight: 800, color: "#1D4ED8" }}>x{quantity}</Typography>
                        <Typography sx={{ fontSize: "14px", fontWeight: 600 }}>$ {(product.price * quantity).toFixed(2)}</Typography>
                      </Box>
                    </Box>
                  </Box>
                ))}
              </Box>
            )}

            <Divider sx={{ mb: 3 }} />

            <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5, mb: 3 }}>
              <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                <Typography sx={{ fontSize: "13px", fontWeight: 600 }}>Subtotal</Typography>
                <Typography sx={{ fontSize: "14px", fontWeight: 800 }}>${subtotal.toFixed(2)}</Typography>
              </Box>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <Typography sx={{ fontSize: "13px", fontWeight: 600 }}>Shipping</Typography>
                <Typography sx={{ fontSize: "14px", fontWeight: 800 }}>${shipping.toFixed(2)}</Typography>
              </Box>
            </Box>

            <Divider sx={{ mb: 3 }} />

            <Box sx={{ display: "flex", justifyContent: "space-between" }}>
              <Typography sx={{ fontSize: "15px", fontWeight: 800 }}>Total</Typography>
              <Typography sx={{ fontSize: "15px", fontWeight: 800 }}>${total.toFixed(2)}</Typography>
            </Box>

          </Box>
        </Grid>

      </Grid>
    </Box>
  );
}
