
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

const CartContext = createContext(null);

function readStorage(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

function normalizeId(id) {
  return id == null ? "" : String(id);
}

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState(() =>
    readStorage("menuniverse-cart", []).map((item) => ({
      ...item,
      id: normalizeId(item.id || item._id),
    }))
  );

  const [wishlist, setWishlist] = useState(() =>
    readStorage("menuniverse-wishlist", []).map((id) =>
      normalizeId(typeof id === "object" ? id.id || id._id : id)
    ).filter(Boolean)
  );

  // Persist cart
  useEffect(() => {
    localStorage.setItem(
      "menuniverse-cart",
      JSON.stringify(cartItems)
    );
  }, [cartItems]);

  // Persist wishlist
  useEffect(() => {
    localStorage.setItem(
      "menuniverse-wishlist",
      JSON.stringify(wishlist)
    );
  }, [wishlist]);

  // Add product to cart
  const addToCart = (product, size, color, quantity = 1) => {
    if (!product || !size || !color || !product.inStock) {
      return false;
    }

    const productId = normalizeId(product.id || product._id);

    if (!productId) return false;

    const safeQuantity = Math.max(
      1,
      Math.min(10, Number(quantity) || 1)
    );

    setCartItems((previous) => {
      const existingItem = previous.find(
        (item) =>
          normalizeId(item.id) === productId &&
          item.size === size &&
          item.color === color
      );

      if (existingItem) {
        return previous.map((item) =>
          normalizeId(item.id) === productId &&
          item.size === size &&
          item.color === color
            ? {
                ...item,
                quantity: Math.min(
                  item.quantity + safeQuantity,
                  10
                ),
              }
            : item
        );
      }

      return [
        ...previous,
        {
          ...product,
          id: productId,
          size,
          color,
          quantity: safeQuantity,
        },
      ];
    });

    return true;
  };

  // Remove cart item
  const removeFromCart = (productId, size, color) => {
    const normalizedId = normalizeId(productId);

    setCartItems((previous) =>
      previous.filter(
        (item) =>
          !(
            normalizeId(item.id) === normalizedId &&
            item.size === size &&
            item.color === color
          )
      )
    );
  };

  // Update cart quantity
  const updateCartQuantity = (
    productId,
    size,
    color,
    quantity
  ) => {
    const normalizedId = normalizeId(productId);
    const safeQuantity = Math.max(
      1,
      Math.min(10, Number(quantity) || 1)
    );

    setCartItems((previous) =>
      previous.map((item) =>
        normalizeId(item.id) === normalizedId &&
        item.size === size &&
        item.color === color
          ? { ...item, quantity: safeQuantity }
          : item
      )
    );
  };

  // Clear cart
  const clearCart = () => {
    setCartItems([]);
  };

  // Add or remove a product from wishlist.
  // Accepts either a product object or a product ID.
  const toggleWishlist = (productOrId) => {
    const productId = normalizeId(
      typeof productOrId === "object"
        ? productOrId?.id || productOrId?._id
        : productOrId
    );

    if (!productId) return;

    setWishlist((previous) =>
      previous.includes(productId)
        ? previous.filter((id) => id !== productId)
        : [...previous, productId]
    );
  };

  // Check wishlist status
  const isWishlisted = (productId) =>
    wishlist.includes(normalizeId(productId));

  // Remove from wishlist
  const removeFromWishlist = (productId) => {
    const normalizedId = normalizeId(productId);

    setWishlist((previous) =>
      previous.filter((id) => id !== normalizedId)
    );
  };

  // Add a supplied product snapshot to cart.
  // Pass the product object, size and color.
  const addWishlistItemToCart = (product, size, color) => {
    if (!product || typeof product !== "object") {
      return false;
    }

    return addToCart(product, size, color, 1);
  };

  // Total number of units
  const cartCount = cartItems.reduce(
    (total, item) => total + Number(item.quantity || 0),
    0
  );

  // Total cart price
  const cartTotal = cartItems.reduce(
    (total, item) =>
      total +
      Number(item.price || 0) * Number(item.quantity || 0),
    0
  );

  const value = {
    cartItems,
    wishlist,
    cartCount,
    cartTotal,
    addToCart,
    removeFromCart,
    updateCartQuantity,
    clearCart,
    toggleWishlist,
    isWishlisted,
    removeFromWishlist,
    addWishlistItemToCart,
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used inside CartProvider");
  }

  return context;
}
