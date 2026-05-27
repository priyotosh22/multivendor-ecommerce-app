import { useContext, useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import AppContext from "../Context/Context";
import LocationButton, {
  fetchSavedLocations,
  getMapLink,
  getSavedLocations,
} from "./LocationButton";

const paymentOptions = [
  {
    id: "upi",
    title: "UPI",
    description: "Pay using PhonePe, Google Pay, Paytm, or any UPI app.",
  },
  {
    id: "card",
    title: "Credit / Debit Card",
    description: "Use Visa, Mastercard, RuPay, or other bank cards.",
  },
  {
    id: "netbanking",
    title: "Net Banking",
    description: "Choose your bank and complete payment securely.",
  },
  {
    id: "cod",
    title: "Cash on Delivery",
    description: "Pay when the package reaches your address.",
  },
];

const initialAddress = {
  fullName: "",
  phone: "",
  pincode: "",
  addressLine1: "",
  addressLine2: "",
  landmark: "",
  city: "",
  state: "",
  deliveryLocation: null,
};

const Checkout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { cart, clearCart, refreshData } = useContext(AppContext);
  const [step, setStep] = useState("address");
  const [address, setAddress] = useState(initialAddress);
  const [paymentMethod, setPaymentMethod] = useState("upi");
  const [upiId, setUpiId] = useState("");
  const [card, setCard] = useState({ number: "", name: "", expiry: "", cvv: "" });
  const [processing, setProcessing] = useState(false);
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const [liveLocations, setLiveLocations] = useState(getSavedLocations());
  const [reportForm, setReportForm] = useState({
    subject: "Delivery issue",
    message: "",
    rating: "5",
  });
  const [reportSent, setReportSent] = useState(false);
  const isAuthenticated = Boolean(localStorage.getItem("token"));

  const checkoutItems = useMemo(() => {
    const stateItems = location.state?.items;
    if (Array.isArray(stateItems) && stateItems.length > 0) {
      return stateItems.map((item) => ({
        ...item,
        quantity: item.quantity || 1,
      }));
    }

    return cart.map((item) => ({ ...item, quantity: item.quantity || 1 }));
  }, [cart, location.state]);

  const isCartCheckout = location.state?.mode !== "buyNow";

  const totalPrice = checkoutItems.reduce(
    (total, item) => total + Number(item.price || 0) * Number(item.quantity || 1),
    0,
  );

  const deliveryCharge = totalPrice > 999 || totalPrice === 0 ? 0 : 49;
  const payableAmount = totalPrice + deliveryCharge;

  useEffect(() => {
    if (!isAuthenticated) {
      localStorage.setItem("authRedirect", "/checkout");
      navigate("/login?redirect=%2Fcheckout");
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    const refreshLocations = async () => {
      try {
        setLiveLocations(await fetchSavedLocations());
      } catch (locationError) {
        console.log(locationError);
        setLiveLocations(getSavedLocations());
      }
    };
    refreshLocations();
    const intervalId = window.setInterval(refreshLocations, 3000);
    window.addEventListener("live-location-updated", refreshLocations);
    window.addEventListener("storage", refreshLocations);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener("live-location-updated", refreshLocations);
      window.removeEventListener("storage", refreshLocations);
    };
  }, []);

  const updateAddress = (event) => {
    const { name, value } = event.target;
    setAddress((currentAddress) => ({
      ...currentAddress,
      [name]: value,
    }));
  };

  const isAddressComplete = Object.entries(address)
    .filter(([key]) => key !== "addressLine2" && key !== "landmark" && key !== "deliveryLocation")
    .every(([, value]) => value.trim().length > 0);

  const isPaymentComplete =
    paymentMethod === "cod" ||
    paymentMethod === "netbanking" ||
    (paymentMethod === "upi" && upiId.trim().length >= 5) ||
    (paymentMethod === "card" &&
      card.number.trim().length >= 12 &&
      card.name.trim().length > 2 &&
      card.expiry.trim().length >= 4 &&
      card.cvv.trim().length >= 3);

  const updateStock = async () => {
    for (const item of checkoutItems) {
      const updatedStockQuantity = Math.max(
        Number(item.stockQuantity || 0) - Number(item.quantity || 1),
        0,
      );

      const { imageUrl, imageData, imageType, quantity, ...productData } = item;
      const updatedProductData = {
        ...productData,
        stockQuantity: updatedStockQuantity,
      };

      const imageResponse = await axios.get(
        `http://localhost:8080/api/product/${item.id}/image`,
        { responseType: "blob" },
      );
      const imageFile = new File([imageResponse.data], item.imageName || "product-image", {
        type: imageResponse.data.type,
      });

      const formData = new FormData();
      formData.append("imageFile", imageFile);
      formData.append(
        "product",
        new Blob([JSON.stringify(updatedProductData)], {
          type: "application/json",
        }),
      );

      await axios.put(`http://localhost:8080/api/product/${item.id}`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
    }
  };

  const placeOrder = async () => {
    if (!isPaymentComplete) {
      setError("Please complete the selected payment details.");
      return;
    }

    setProcessing(true);
    setError("");

    try {
      await updateStock();

      const orderDetails = {
        id: `ORD-${Date.now()}`,
        placedAt: new Date().toISOString(),
        status: "Order placed",
        paymentMethod,
        address,
        locations: {
          customer: address.deliveryLocation || liveLocations.customer || null,
          seller: liveLocations.seller || null,
          admin: liveLocations.admin || null,
        },
        items: checkoutItems,
        totalPrice,
        deliveryCharge,
        payableAmount,
        estimatedDelivery: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toLocaleDateString(),
      };

      const existingOrders = JSON.parse(localStorage.getItem("orders") || "[]");
      localStorage.setItem("orders", JSON.stringify([orderDetails, ...existingOrders]));

      if (isCartCheckout) {
        clearCart();
      }

      await refreshData();
      setOrder(orderDetails);
      setStep("done");
    } catch (checkoutError) {
      console.error("Checkout failed:", checkoutError);
      setError("Payment could not be completed. Please check the backend server and try again.");
    } finally {
      setProcessing(false);
    }
  };

  const submitCustomerReport = (event) => {
    event.preventDefault();

    if (!order || reportForm.message.trim().length < 5) {
      setError("Please write a short report message.");
      return;
    }

    const nextReport = {
      id: `REP-${Date.now()}`,
      orderId: order.id,
      customerName: order.address?.fullName || "Customer",
      customerEmail: localStorage.getItem("email") || "",
      subject: reportForm.subject,
      message: reportForm.message.trim(),
      rating: reportForm.rating,
      status: "New",
      createdAt: new Date().toISOString(),
    };
    const existingReports = JSON.parse(localStorage.getItem("customerReports") || "[]");
    localStorage.setItem(
      "customerReports",
      JSON.stringify([nextReport, ...existingReports]),
    );
    setReportForm({
      subject: "Delivery issue",
      message: "",
      rating: "5",
    });
    setReportSent(true);
    setError("");
  };

  if (!isAuthenticated) {
    return null;
  }

  if (checkoutItems.length === 0) {
    return (
      <main className="checkout-page">
        <section className="checkout-empty">
          <h2>Your checkout is empty</h2>
          <p>Add a product to your cart or click Buy Now to start checkout.</p>
          <button className="btn btn-primary" type="button" onClick={() => navigate("/")}>
            Continue Shopping
          </button>
        </section>
      </main>
    );
  }

  return (
    <main className="checkout-page">
      <section className="checkout-shell">
        <div className="checkout-main">
          <div className="checkout-steps">
            <span className={step === "address" ? "active" : ""}>1 Address</span>
            <span className={step === "payment" ? "active" : ""}>2 Payment</span>
            <span className={step === "done" ? "active" : ""}>3 Track</span>
          </div>

          {step === "address" && (
            <div className="checkout-panel">
              <h2>Delivery Address</h2>
              <div className="checkout-form-grid">
                <label>
                  Full Name
                  <input name="fullName" value={address.fullName} onChange={updateAddress} />
                </label>
                <label>
                  Mobile Number
                  <input name="phone" value={address.phone} onChange={updateAddress} />
                </label>
                <label>
                  Pincode
                  <input name="pincode" value={address.pincode} onChange={updateAddress} />
                </label>
                <label>
                  City
                  <input name="city" value={address.city} onChange={updateAddress} />
                </label>
                <label>
                  State
                  <input name="state" value={address.state} onChange={updateAddress} />
                </label>
                <label>
                  Landmark
                  <input name="landmark" value={address.landmark} onChange={updateAddress} />
                </label>
                <label className="checkout-wide">
                  House No, Building, Street
                  <textarea
                    name="addressLine1"
                    value={address.addressLine1}
                    onChange={updateAddress}
                  />
                </label>
                <label className="checkout-wide">
                  Area, Colony
                  <input
                    name="addressLine2"
                    value={address.addressLine2}
                    onChange={updateAddress}
                  />
                </label>
              </div>
              <div className="address-location-panel">
                <div>
                  <strong>Delivery Location</strong>
                  <p>
                    {address.deliveryLocation
                      ? `${address.deliveryLocation.latitude}, ${address.deliveryLocation.longitude}`
                      : "Add your current location for easier delivery tracking."}
                  </p>
                </div>
                <LocationButton
                  role="customer"
                  label="Use Current Location"
                  onLocation={(customerLocation) =>
                    setAddress((currentAddress) => ({
                      ...currentAddress,
                      deliveryLocation: customerLocation,
                    }))
                  }
                />
              </div>
              <div className="checkout-actions">
                <button className="btn btn-secondary" type="button" onClick={() => navigate(-1)}>
                  Back
                </button>
                <button
                  className="btn btn-primary"
                  type="button"
                  disabled={!isAddressComplete}
                  onClick={() => setStep("payment")}
                >
                  Deliver to this Address
                </button>
              </div>
            </div>
          )}

          {step === "payment" && (
            <div className="checkout-panel">
              <h2>Payment Method</h2>
              <div className="payment-options">
                {paymentOptions.map((option) => (
                  <label
                    className={`payment-option ${
                      paymentMethod === option.id ? "selected" : ""
                    }`}
                    key={option.id}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === option.id}
                      onChange={() => setPaymentMethod(option.id)}
                    />
                    <span>
                      <strong>{option.title}</strong>
                      <small>{option.description}</small>
                    </span>
                  </label>
                ))}
              </div>

              {paymentMethod === "upi" && (
                <label className="payment-field">
                  UPI ID
                  <input
                    placeholder="name@bank"
                    value={upiId}
                    onChange={(event) => setUpiId(event.target.value)}
                  />
                </label>
              )}

              {paymentMethod === "card" && (
                <div className="checkout-form-grid">
                  <label className="checkout-wide">
                    Card Number
                    <input
                      value={card.number}
                      onChange={(event) =>
                        setCard((currentCard) => ({
                          ...currentCard,
                          number: event.target.value,
                        }))
                      }
                    />
                  </label>
                  <label>
                    Name on Card
                    <input
                      value={card.name}
                      onChange={(event) =>
                        setCard((currentCard) => ({
                          ...currentCard,
                          name: event.target.value,
                        }))
                      }
                    />
                  </label>
                  <label>
                    Expiry
                    <input
                      placeholder="MM/YY"
                      value={card.expiry}
                      onChange={(event) =>
                        setCard((currentCard) => ({
                          ...currentCard,
                          expiry: event.target.value,
                        }))
                      }
                    />
                  </label>
                  <label>
                    CVV
                    <input
                      value={card.cvv}
                      onChange={(event) =>
                        setCard((currentCard) => ({
                          ...currentCard,
                          cvv: event.target.value,
                        }))
                      }
                    />
                  </label>
                </div>
              )}

              {error && <p className="checkout-error">{error}</p>}

              <div className="checkout-actions">
                <button className="btn btn-secondary" type="button" onClick={() => setStep("address")}>
                  Back
                </button>
                <button
                  className="btn btn-primary"
                  type="button"
                  disabled={processing || !isPaymentComplete}
                  onClick={placeOrder}
                >
                  {processing ? "Processing..." : `Pay $${payableAmount}`}
                </button>
              </div>
            </div>
          )}

          {step === "done" && order && (
            <div className="checkout-panel">
              <h2>Payment Done</h2>
              <p className="order-success">
                Your order {order.id} has been placed successfully.
              </p>
              <div className="tracking-list">
                <div className="tracking-step completed">
                  <span />
                  <div>
                    <strong>Order placed</strong>
                    <small>Payment confirmed and order received.</small>
                  </div>
                </div>
                <div className="tracking-step">
                  <span />
                  <div>
                    <strong>Packed</strong>
                    <small>Your product will be packed by the seller.</small>
                  </div>
                </div>
                <div className="tracking-step">
                  <span />
                  <div>
                    <strong>Shipped</strong>
                    <small>Tracking details will be updated after dispatch.</small>
                  </div>
                </div>
                <div className="tracking-step">
                  <span />
                  <div>
                    <strong>Delivered</strong>
                    <small>Expected delivery: {order.estimatedDelivery}</small>
                  </div>
                </div>
              </div>
              <div className="live-tracking-panel">
                <h3>Live Location Tracking</h3>
                <div className="location-card-grid">
                  {["customer", "seller", "admin"].map((role) => {
                    const locationDetails = liveLocations[role] || order.locations?.[role];
                    return (
                      <div className="location-card" key={role}>
                        <div className="location-card-title">
                          <i className="bi bi-geo-alt-fill" aria-hidden="true"></i>
                          <strong>{role}</strong>
                        </div>
                        {locationDetails ? (
                          <>
                            <p>
                              {locationDetails.latitude}, {locationDetails.longitude}
                            </p>
                            <small>
                              Accuracy: {locationDetails.accuracy || "N/A"} m
                            </small>
                            <small>
                              Updated:{" "}
                              {new Date(locationDetails.updatedAt).toLocaleString()}
                            </small>
                            <a
                              className="map-link"
                              href={getMapLink(locationDetails)}
                              target="_blank"
                              rel="noreferrer"
                            >
                              Open Map
                            </a>
                          </>
                        ) : (
                          <p>No live location shared yet.</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="customer-report-panel">
                <h3>Report an Issue</h3>
                {reportSent ? (
                  <div className="alert alert-success mb-0">
                    Your report was submitted to admin.
                  </div>
                ) : (
                  <form onSubmit={submitCustomerReport}>
                    <div className="checkout-form-grid">
                      <label>
                        Report Type
                        <select
                          value={reportForm.subject}
                          onChange={(event) =>
                            setReportForm((currentReport) => ({
                              ...currentReport,
                              subject: event.target.value,
                            }))
                          }
                        >
                          <option>Delivery issue</option>
                          <option>Payment issue</option>
                          <option>Product damaged</option>
                          <option>Wrong product</option>
                          <option>Other</option>
                        </select>
                      </label>
                      <label>
                        Rating
                        <select
                          value={reportForm.rating}
                          onChange={(event) =>
                            setReportForm((currentReport) => ({
                              ...currentReport,
                              rating: event.target.value,
                            }))
                          }
                        >
                          <option value="5">5 - Excellent</option>
                          <option value="4">4 - Good</option>
                          <option value="3">3 - Average</option>
                          <option value="2">2 - Poor</option>
                          <option value="1">1 - Bad</option>
                        </select>
                      </label>
                      <label className="checkout-wide">
                        Message
                        <textarea
                          value={reportForm.message}
                          onChange={(event) =>
                            setReportForm((currentReport) => ({
                              ...currentReport,
                              message: event.target.value,
                            }))
                          }
                          placeholder="Tell admin what happened with this order"
                        />
                      </label>
                    </div>
                    <div className="checkout-actions">
                      <button className="btn btn-primary" type="submit">
                        Submit Report
                      </button>
                    </div>
                  </form>
                )}
              </div>
              <div className="checkout-actions">
                <button className="btn btn-primary" type="button" onClick={() => navigate("/")}>
                  Continue Shopping
                </button>
              </div>
            </div>
          )}
        </div>

        <aside className="order-summary">
          <h3>Order Summary</h3>
          <div className="summary-items">
            {checkoutItems.map((item) => (
              <div className="summary-item" key={item.id}>
                <div>
                  <strong>{item.name}</strong>
                  <small>
                    {item.brand} x {item.quantity}
                  </small>
                </div>
                <span>${Number(item.price || 0) * Number(item.quantity || 1)}</span>
              </div>
            ))}
          </div>
          <div className="summary-row">
            <span>Items</span>
            <strong>${totalPrice}</strong>
          </div>
          <div className="summary-row">
            <span>Delivery</span>
            <strong>{deliveryCharge === 0 ? "Free" : `$${deliveryCharge}`}</strong>
          </div>
          <div className="summary-total">
            <span>Total</span>
            <strong>${payableAmount}</strong>
          </div>
        </aside>
      </section>
    </main>
  );
};

export default Checkout;
