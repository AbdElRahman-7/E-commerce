"use client";

import { useEffect } from "react";
import { Provider } from "react-redux";
import { store } from "./index";
import { hydrateCart } from "./cartSlice";
import { hydrateWishlist } from "./wishlistSlice";
import { loadStore, saveStore } from "./persistence";

export default function StoreProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  useEffect(() => {
    const saved = loadStore();
    store.dispatch(hydrateCart(saved.cart));
    store.dispatch(hydrateWishlist(saved.wishlist));

    return store.subscribe(() => {
      const { cart, wishlist } = store.getState();
      saveStore({ cart: cart.items, wishlist: wishlist.items });
    });
  }, []);

  return <Provider store={store}>{children}</Provider>;
}
