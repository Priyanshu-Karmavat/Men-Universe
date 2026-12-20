
import { Link, useNavigate } from "react-router-dom";

import {
  FiMinus,
  FiPlus,
  FiTrash2,
  FiShoppingBag,
} from "react-icons/fi";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useCart } from "../context/CartContext";

import "../styles/cart-wishlist.css";

function formatPrice(price) {
  return `₹${Number(price || 0).toLocaleString("en-IN")}`;
}

function Cart() {
  const {
    cartItems,
    cartCount,
    cartTotal,
    removeFromCart,
    updateCartQuantity,
  } = useCart();

  const navigate = useNavigate();

  return (
    <>
      <Navbar />

      <main className="shopping-page">
        <div className="shopping-page-container">

          {/* PAGE HEADING */}
          <div className="shopping-page-heading">
            <p>YOUR SELECTION</p>
            <h1>Shopping Bag</h1>
            <span>{cartCount} items in your bag</span>
          </div>

          {cartItems.length === 0 ? (
            <div className="shopping-empty">
              <FiShoppingBag />

              <h2>Your bag is waiting</h2>

              <p>
                Discover something you love and add it to your bag.
              </p>

              <Link to="/shop">Continue Shopping</Link>
            </div>
          ) : (
            <div className="cart-layout">

              {/* CART ITEMS */}
              <div className="cart-items">

                {cartItems.map((item) => (
                  <article
                    className="cart-item"
                    key={`${item.id}-${item.size}-${item.color}`}
                  >
                    <Link
                      to={`/product/${item.id}`}
                      className="cart-item-image"
                    >
                      <img
                        src={item.image || item.images?.[0]}
                        alt={item.name}
                      />
                    </Link>

                    <div className="cart-item-info">

                      <p>{item.category}</p>

                      <Link to={`/product/${item.id}`}>
                        <h2>{item.name}</h2>
                      </Link>

                      <span>Size: {item.size}</span>
                      <span>Color: {item.color}</span>

                      <strong>{formatPrice(item.price)}</strong>

                      {/* QUANTITY AND REMOVE */}
                      <div className="cart-item-actions">

                        <div className="cart-quantity">
                          <button
                            type="button"
                            onClick={() =>
                              updateCartQuantity(
                                item.id,
                                item.size,
                                item.color,
                                item.quantity - 1
                              )
                            }
                            disabled={item.quantity <= 1}
                            aria-label="Decrease quantity"
                          >
                            <FiMinus />
                          </button>

                          <span>{item.quantity}</span>

                          <button
                            type="button"
                            onClick={() =>
                              updateCartQuantity(
                                item.id,
                                item.size,
                                item.color,
                                item.quantity + 1
                              )
                            }
                            disabled={item.quantity >= 10}
                            aria-label="Increase quantity"
                          >
                            <FiPlus />
                          </button>
                        </div>

                        <button
                          type="button"
                          className="cart-remove"
                          onClick={() =>
                            removeFromCart(
                              item.id,
                              item.size,
                              item.color
                            )
                          }
                        >
                          <FiTrash2 />
                          Remove
                        </button>

                      </div>
                    </div>

                    <strong className="cart-item-total">
                      {formatPrice(item.price * item.quantity)}
                    </strong>
                  </article>
                ))}

                <Link
                  to="/shop"
                  className="cart-continue-shopping"
                >
                  ← Continue Shopping
                </Link>

              </div>

              {/* ORDER SUMMARY */}
              <aside className="cart-summary">
                <h2>Order Summary</h2>

                <div>
                  <span>Subtotal ({cartCount} items)</span>
                  <strong>{formatPrice(cartTotal)}</strong>
                </div>

                <div>
                  <span>Shipping</span>
                  <strong>Calculated at checkout</strong>
                </div>

                <div className="cart-summary-total">
                  <span>Total</span>
                  <strong>{formatPrice(cartTotal)}</strong>
                </div>

                <button
                  type="button"
                  className="cart-checkout-btn"
                  onClick={() =>
                    navigate("/checkout")
                  }
                >
                  {/* <Link to="/checkout" className="cart-checkout-button"> */}
                  PROCEED TO CHECKOUT
                  {/* </Link> */}
                </button>

                <p>
                  Taxes and shipping will be confirmed at checkout.
                </p>
              </aside>

            </div>
          )}

        </div>
      </main>

      <Footer />
    </>
  );
}

export default Cart;
