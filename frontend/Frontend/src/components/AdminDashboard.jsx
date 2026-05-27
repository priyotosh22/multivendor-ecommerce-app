import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import LocationButton, {
  fetchSavedLocations,
  getMapLink,
  getSavedLocations,
} from "./LocationButton";

const sections = [
  { id: "users", label: "Users", icon: "bi-people-fill" },
  { id: "products", label: "Products", icon: "bi-box-seam-fill" },
  { id: "sellers", label: "Sellers", icon: "bi-shop" },
  { id: "orders", label: "Orders", icon: "bi-receipt-cutoff" },
  { id: "reports", label: "Reports", icon: "bi-flag-fill" },
];

const orderStatuses = [
  "Order placed",
  "Packed",
  "Shipped",
  "Out for delivery",
  "Delivered",
  "Cancelled",
];

const reportStatuses = ["New", "In Review", "Resolved"];

const readLocalArray = (key) => {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(value) ? value : [];
  } catch (error) {
    console.error(`Unable to read ${key}:`, error);
    return [];
  }
};

const getListFromResponse = (data) => {
  if (Array.isArray(data)) {
    return data;
  }

  if (Array.isArray(data?.content)) {
    return data.content;
  }

  if (Array.isArray(data?.data)) {
    return data.data;
  }

  return [];
};

const fetchFromFirstAvailable = async (urls) => {
  let lastError;

  for (const url of urls) {
    try {
      const response = await axios.get(url);
      return getListFromResponse(response.data);
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError;
};

const formatDate = (value) => {
  if (!value) {
    return "Not available";
  }

  return new Date(value).toLocaleString();
};

const statusClass = (status = "") => {
  const normalizedStatus = status.toLowerCase();
  if (normalizedStatus.includes("deliver") || normalizedStatus.includes("active")) {
    return "bg-success";
  }
  if (normalizedStatus.includes("cancel") || normalizedStatus.includes("reject")) {
    return "bg-danger";
  }
  if (normalizedStatus.includes("ship") || normalizedStatus.includes("review")) {
    return "bg-primary";
  }

  return "bg-warning text-dark";
};

const AdminDashboard = () => {
  const [activeSection, setActiveSection] = useState("users");
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [sellers, setSellers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [reports, setReports] = useState([]);
  const [locations, setLocations] = useState(getSavedLocations());
  const [messages, setMessages] = useState({});

  const dashboardStats = useMemo(
    () => [
      { label: "Users", value: users.length },
      { label: "Products", value: products.length },
      { label: "Sellers", value: sellers.length },
      { label: "Orders", value: orders.length },
      { label: "Reports", value: reports.length },
    ],
    [orders.length, products.length, reports.length, sellers.length, users.length],
  );

  const sellerSummary = useMemo(() => {
    const isPending = (seller) =>
      String(seller.status || "PENDING").toUpperCase() === "PENDING";
    const isActive = (seller) =>
      String(seller.status || "").toUpperCase() === "ACTIVE";
    const isRejected = (seller) =>
      String(seller.status || "").toUpperCase() === "REJECTED";

    return [
      { label: "Total Listed Sellers", value: sellers.length },
      { label: "Active Sellers", value: sellers.filter(isActive).length },
      { label: "Pending Requests", value: sellers.filter(isPending).length },
      { label: "Rejected Sellers", value: sellers.filter(isRejected).length },
    ];
  }, [sellers]);

  const setSectionMessage = (section, message) => {
    setMessages((currentMessages) => ({
      ...currentMessages,
      [section]: message,
    }));
  };

  const refreshLocalData = async () => {
    setOrders(readLocalArray("orders"));
    setReports(readLocalArray("customerReports"));

    try {
      setLocations(await fetchSavedLocations());
    } catch (error) {
      console.log(error);
      setLocations(getSavedLocations());
    }
  };

  const fetchUsers = async () => {
    try {
      const userList = await fetchFromFirstAvailable([
        "http://localhost:8080/api/auth/users",
        "http://localhost:8080/api/users",
      ]);
      setUsers(userList);
      setSectionMessage("users", "");
    } catch (error) {
      const fallbackUser = localStorage.getItem("email")
        ? [
            {
              id: localStorage.getItem("userId") || "current-user",
              name: "Current logged-in user",
              email: localStorage.getItem("email"),
              role: localStorage.getItem("role") || "ADMIN",
              status: localStorage.getItem("status") || "ACTIVE",
            },
          ]
        : [];

      setUsers(fallbackUser);
      setSectionMessage(
        "users",
        "User API is not available yet, so only the current browser session is shown.",
      );
      console.log(error);
    }
  };

  const fetchProducts = async () => {
    try {
      const response = await axios.get("http://localhost:8080/api/products");
      setProducts(getListFromResponse(response.data));
      setSectionMessage("products", "");
    } catch (error) {
      setProducts([]);
      setSectionMessage("products", "Unable to load products from the backend.");
      console.log(error);
    }
  };

  const fetchSellers = async () => {
    try {
      const sellerList = await fetchFromFirstAvailable([
        "http://localhost:8080/api/auth/sellers",
        "http://localhost:8080/api/sellers",
      ]);
      setSellers(sellerList);
      setSectionMessage("sellers", "");
    } catch (error) {
      try {
        const response = await axios.get(
          "http://localhost:8080/api/auth/pending-sellers",
        );
        setSellers(getListFromResponse(response.data));
        setSectionMessage(
          "sellers",
          "Showing pending seller requests only. Add an all-sellers API to show active and rejected sellers too.",
        );
      } catch (pendingError) {
        setSellers([]);
        setSectionMessage("sellers", "Unable to load seller details from the backend.");
        console.log(error);
        console.log(pendingError);
      }
    }
  };

  useEffect(() => {
    fetchUsers();
    fetchProducts();
    fetchSellers();
    refreshLocalData();

    const handleLocalChange = () => {
      refreshLocalData();
    };
    window.addEventListener("storage", handleLocalChange);
    window.addEventListener("live-location-updated", handleLocalChange);

    return () => {
      window.removeEventListener("storage", handleLocalChange);
      window.removeEventListener("live-location-updated", handleLocalChange);
    };
  }, []);

  const approveSeller = async (sellerId) => {
    try {
      await axios.put(`http://localhost:8080/api/auth/approve-seller/${sellerId}`);
      alert("Seller approved successfully");
      fetchSellers();
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        error.response?.data ||
        "Unable to approve seller";
      alert(errorMessage);
      console.log(error);
    }
  };

  const rejectSeller = async (sellerId) => {
    try {
      await axios.put(`http://localhost:8080/api/auth/reject-seller/${sellerId}`);
      alert("Seller rejected successfully");
      fetchSellers();
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        error.response?.data ||
        "Unable to reject seller";
      alert(errorMessage);
      console.log(error);
    }
  };

  const updateOrderStatus = (orderId, nextStatus) => {
    const updatedOrders = orders.map((order) =>
      order.id === orderId
        ? {
            ...order,
            status: nextStatus,
            statusUpdatedAt: new Date().toISOString(),
          }
        : order,
    );
    setOrders(updatedOrders);
    localStorage.setItem("orders", JSON.stringify(updatedOrders));
  };

  const updateReportStatus = (reportId, nextStatus) => {
    const updatedReports = reports.map((report) =>
      report.id === reportId
        ? {
            ...report,
            status: nextStatus,
            statusUpdatedAt: new Date().toISOString(),
          }
        : report,
    );
    setReports(updatedReports);
    localStorage.setItem("customerReports", JSON.stringify(updatedReports));
  };

  const renderMessage = (section) =>
    messages[section] ? (
      <div className="admin-inline-message">{messages[section]}</div>
    ) : null;

  const renderEmpty = (label) => (
    <div className="admin-empty-state">
      <i className="bi bi-inbox" aria-hidden="true"></i>
      <h4>No {label} found</h4>
      <p>Data will appear here when it is available.</p>
    </div>
  );

  const renderUsers = () => (
    <section className="admin-section-panel">
      <div className="admin-section-title">
        <div>
          <h2>Users</h2>
          <p>Customer and account details.</p>
        </div>
      </div>
      {renderMessage("users")}
      {users.length === 0 ? (
        renderEmpty("users")
      ) : (
        <div className="table-responsive">
          <table className="table admin-table align-middle">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Mobile</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id || user.email}>
                  <td>{user.name || user.username || "Not available"}</td>
                  <td>{user.email || "Not available"}</td>
                  <td>{user.role || "CUSTOMER"}</td>
                  <td>
                    <span className={`badge ${statusClass(user.status || "ACTIVE")}`}>
                      {user.status || "ACTIVE"}
                    </span>
                  </td>
                  <td>{user.phone || user.mobile || "Not available"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );

  const renderProducts = () => (
    <section className="admin-section-panel">
      <div className="admin-section-title">
        <div>
          <h2>Products</h2>
          <p>Product details, stock, price, and availability.</p>
        </div>
        <a className="btn btn-primary" href="/add_product">
          Add Product
        </a>
      </div>
      {renderMessage("products")}
      {products.length === 0 ? (
        renderEmpty("products")
      ) : (
        <div className="table-responsive">
          <table className="table admin-table align-middle">
            <thead>
              <tr>
                <th>Product</th>
                <th>Brand</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Status</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id}>
                  <td>
                    <strong>{product.name}</strong>
                    <small>{product.desc || "No description"}</small>
                  </td>
                  <td>{product.brand || "Not available"}</td>
                  <td>{product.category || "Not available"}</td>
                  <td>${product.price || 0}</td>
                  <td>{product.stockQuantity ?? "Not available"}</td>
                  <td>
                    <span className={`badge ${product.available ? "bg-success" : "bg-danger"}`}>
                      {product.available ? "Available" : "Out of Stock"}
                    </span>
                  </td>
                  <td>
                    <a className="admin-link" href={`/product/${product.id}`}>
                      View
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );

  const renderSellers = () => (
    <section className="admin-section-panel">
      <div className="admin-section-title">
        <div>
          <h2>Sellers</h2>
          <p>Seller requests, shop details, and location.</p>
        </div>
      </div>
      {renderMessage("sellers")}
      {sellers.length === 0 ? (
        renderEmpty("sellers")
      ) : (
        <div>
          <div className="seller-summary-grid">
            {sellerSummary.map((summary) => (
              <div className="seller-summary-card" key={summary.label}>
                <span>{summary.label}</span>
                <strong>{summary.value}</strong>
              </div>
            ))}
          </div>

          <div className="table-responsive">
            <table className="table admin-table align-middle">
              <thead>
                <tr>
                  <th>Shop</th>
                  <th>Email</th>
                  <th>Mobile</th>
                  <th>Address</th>
                  <th>Status</th>
                  <th>Location</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {sellers.map((seller) => (
                  <tr key={seller.id || seller.email}>
                    <td>{seller.shopName || seller.name || "Seller Account"}</td>
                    <td>{seller.email || "Not available"}</td>
                    <td>{seller.phone || "Not available"}</td>
                    <td>{seller.address || "Not available"}</td>
                    <td>
                      <span className={`badge ${statusClass(seller.status || "PENDING")}`}>
                        {seller.status || "PENDING"}
                      </span>
                    </td>
                    <td>
                      {locations.seller ? (
                        <a
                          className="admin-link"
                          href={getMapLink(locations.seller)}
                          target="_blank"
                          rel="noreferrer"
                        >
                          Open Map
                        </a>
                      ) : (
                        "Not shared"
                      )}
                    </td>
                    <td>
                      {(seller.status || "PENDING") === "PENDING" ? (
                        <div className="admin-action-row">
                          <button
                            className="btn btn-success btn-sm"
                            type="button"
                            onClick={() => approveSeller(seller.id)}
                          >
                            Approve
                          </button>
                          <button
                            className="btn btn-danger btn-sm"
                            type="button"
                            onClick={() => rejectSeller(seller.id)}
                          >
                            Reject
                          </button>
                        </div>
                      ) : (
                        "No action"
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );

  const renderOrders = () => (
    <section className="admin-section-panel">
      <div className="admin-section-title">
        <div>
          <h2>Orders</h2>
          <p>Order list, current status, customer address, and payment details.</p>
        </div>
      </div>
      {orders.length === 0 ? (
        renderEmpty("orders")
      ) : (
        <div className="admin-order-list">
          {orders.map((order) => (
            <article className="admin-order-card" key={order.id}>
              <div className="admin-order-header">
                <div>
                  <h3>{order.id}</h3>
                  <p>Placed: {formatDate(order.placedAt)}</p>
                </div>
                <div className="admin-status-editor">
                  <span className={`badge ${statusClass(order.status)}`}>
                    {order.status || "Order placed"}
                  </span>
                  <select
                    value={order.status || "Order placed"}
                    onChange={(event) => updateOrderStatus(order.id, event.target.value)}
                  >
                    {orderStatuses.map((status) => (
                      <option value={status} key={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="admin-detail-grid">
                <div>
                  <strong>Customer</strong>
                  <p>{order.address?.fullName || "Not available"}</p>
                  <small>{order.address?.phone || "No phone"}</small>
                </div>
                <div>
                  <strong>Delivery Address</strong>
                  <p>
                    {[order.address?.addressLine1, order.address?.addressLine2]
                      .filter(Boolean)
                      .join(", ") || "Not available"}
                  </p>
                  <small>
                    {[order.address?.city, order.address?.state, order.address?.pincode]
                      .filter(Boolean)
                      .join(", ")}
                  </small>
                </div>
                <div>
                  <strong>Payment</strong>
                  <p>{order.paymentMethod?.toUpperCase() || "Not available"}</p>
                  <small>Total: ${order.payableAmount || order.totalPrice || 0}</small>
                </div>
                <div>
                  <strong>Locations</strong>
                  <div className="admin-location-links">
                    {["customer", "seller", "admin"].map((role) => {
                      const locationDetails = order.locations?.[role] || locations[role];
                      return locationDetails ? (
                        <a
                          href={getMapLink(locationDetails)}
                          target="_blank"
                          rel="noreferrer"
                          key={role}
                        >
                          {role}
                        </a>
                      ) : (
                        <span key={role}>{role}: none</span>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="admin-items-list">
                {(order.items || []).map((item) => (
                  <span key={`${order.id}-${item.id}`}>
                    {item.name} x {item.quantity || 1}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );

  const renderReports = () => (
    <section className="admin-section-panel">
      <div className="admin-section-title">
        <div>
          <h2>Reports</h2>
          <p>Customer reports and complaints submitted from order tracking.</p>
        </div>
      </div>
      {reports.length === 0 ? (
        renderEmpty("reports")
      ) : (
        <div className="admin-report-list">
          {reports.map((report) => (
            <article className="admin-report-card" key={report.id}>
              <div>
                <div className="admin-report-topline">
                  <h3>{report.subject || "Customer Report"}</h3>
                  <span className={`badge ${statusClass(report.status || "New")}`}>
                    {report.status || "New"}
                  </span>
                </div>
                <p>{report.message}</p>
                <div className="admin-report-meta">
                  <span>Order: {report.orderId || "Not linked"}</span>
                  <span>Customer: {report.customerName || "Not available"}</span>
                  <span>Rating: {report.rating || "N/A"}</span>
                  <span>Created: {formatDate(report.createdAt)}</span>
                </div>
              </div>
              <select
                value={report.status || "New"}
                onChange={(event) => updateReportStatus(report.id, event.target.value)}
              >
                {reportStatuses.map((status) => (
                  <option value={status} key={status}>
                    {status}
                  </option>
                ))}
              </select>
            </article>
          ))}
        </div>
      )}
    </section>
  );

  const sectionContent = {
    users: renderUsers,
    products: renderProducts,
    sellers: renderSellers,
    orders: renderOrders,
    reports: renderReports,
  };

  return (
    <main className="admin-dashboard-page">
      <section className="admin-dashboard-shell">
        <div className="dashboard-heading">
          <div>
            <h1 className="mb-0">Admin Dashboard</h1>
            <p>Manage users, products, sellers, orders, and customer reports.</p>
          </div>
          <LocationButton role="admin" label="Admin Location" />
        </div>

        <div className="admin-stats-grid">
          {dashboardStats.map((stat) => (
            <div className="admin-stat-card" key={stat.label}>
              <span>{stat.label}</span>
              <strong>{stat.value}</strong>
            </div>
          ))}
        </div>

        <div className="admin-dashboard-layout">
          <aside className="admin-sidebar">
            {sections.map((section) => (
              <button
                className={activeSection === section.id ? "active" : ""}
                type="button"
                onClick={() => setActiveSection(section.id)}
                key={section.id}
              >
                <i className={`bi ${section.icon}`} aria-hidden="true"></i>
                <span>{section.label}</span>
              </button>
            ))}
          </aside>

          <div className="admin-content">
            {sectionContent[activeSection]?.()}
          </div>
        </div>
      </section>
    </main>
  );
};

export default AdminDashboard;
