import { useContext, useEffect, useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import AppContext from "../Context/Context";
import LocationButton from "./LocationButton";

const SellerDashboard = () => {
  const { refreshData } = useContext(AppContext);
  const navigate = useNavigate();
  const [seller, setSeller] = useState({
    email: localStorage.getItem("email") || "",
    shopName: localStorage.getItem("shopName") || "",
    phone: localStorage.getItem("phone") || "",
    address: localStorage.getItem("address") || "",
    status: localStorage.getItem("status") || "PENDING",
  });
  const [message, setMessage] = useState("");
  const [products, setProducts] = useState([]);
  const [productsMessage, setProductsMessage] = useState("");
  const role = localStorage.getItem("role") || "";
  const isLoggedIn = Boolean(localStorage.getItem("token"));

  useEffect(() => {
    const email = localStorage.getItem("email");
    const currentRole = localStorage.getItem("role");

    if (!email) {
      setMessage("Please login as a seller to view your dashboard.");
      return;
    }

    if (currentRole === "ADMIN") {
      return;
    }

    const fetchSellerStatus = async () => {
      try {
        const response = await axios.get(
          `http://localhost:8080/api/auth/seller-status?email=${encodeURIComponent(
            email,
          )}`,
        );

        setSeller(response.data);
        localStorage.setItem("status", response.data.status || "PENDING");
        localStorage.setItem("shopName", response.data.shopName || "");
        localStorage.setItem("phone", response.data.phone || "");
        localStorage.setItem("address", response.data.address || "");
      } catch (error) {
        setMessage("Unable to load latest seller status.");
        console.log(error);
      }
    };

    fetchSellerStatus();
  }, []);

  const isActive = seller.status === "ACTIVE";
  const canManageProducts =
    isLoggedIn && (role === "ADMIN" || (role === "SELLER" && isActive));

  const fetchProducts = async () => {
    try {
      const response = await axios.get("http://localhost:8080/api/products");
      setProducts(Array.isArray(response.data) ? response.data : []);
      setProductsMessage("");
    } catch (error) {
      setProducts([]);
      setProductsMessage("Unable to load products for management.");
      console.log(error);
    }
  };

  useEffect(() => {
    if (canManageProducts) {
      fetchProducts();
    }
  }, [canManageProducts]);

  const deleteProduct = async (productId) => {
    if (!canManageProducts) {
      alert("Only active sellers or admins can delete products.");
      return;
    }

    const confirmed = window.confirm("Delete this product?");
    if (!confirmed) {
      return;
    }

    try {
      await axios.delete(`http://localhost:8080/api/product/${productId}`);
      setProducts((currentProducts) =>
        currentProducts.filter((product) => product.id !== productId),
      );
      refreshData();
      alert("Product deleted successfully");
    } catch (error) {
      alert("Unable to delete product.");
      console.log(error);
    }
  };

  return (
    <main className="seller-dashboard-page">
      <section className="seller-dashboard-shell">
        <div className="dashboard-heading">
          <h1 className="mb-0">Seller Dashboard</h1>
          <LocationButton role="seller" label="Seller Location" />
        </div>

        {message && <div className="alert alert-warning">{message}</div>}

        <div className="card p-4 mb-4" style={{ width: "100%", height: "auto" }}>
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h4 className="mb-0">{seller.shopName || "Seller Account"}</h4>
            <span
              className={`badge ${isActive ? "bg-success" : "bg-warning text-dark"}`}
            >
              {seller.status || "PENDING"}
            </span>
          </div>

          <p className="mb-2">
            <strong>Email:</strong> {seller.email || "Not available"}
          </p>
          <p className="mb-2">
            <strong>Mobile:</strong> {seller.phone || "Not available"}
          </p>
          <p className="mb-0">
            <strong>Address:</strong> {seller.address || "Not available"}
          </p>
        </div>

        {isActive ? (
          <div className="alert alert-success">
            Your seller account is active. You can now manage seller features.
          </div>
        ) : (
          <div className="alert alert-info">
            Your seller request is pending. Please wait for admin approval.
          </div>
        )}

        {canManageProducts && (
          <section className="seller-product-panel">
            <div className="seller-product-heading">
              <div>
                <h2>Product Management</h2>
                <p>Add products and manage update/delete actions from seller dashboard.</p>
              </div>
              <button
                className="btn btn-primary"
                type="button"
                onClick={() => navigate("/add_product")}
              >
                Add Product
              </button>
            </div>

            {productsMessage && (
              <div className="alert alert-warning">{productsMessage}</div>
            )}

            {products.length === 0 ? (
              <div className="seller-products-empty">
                <h4>No products found</h4>
                <p>Add your first product to start selling.</p>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table seller-products-table align-middle">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Brand</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>Stock</th>
                      <th>Status</th>
                      <th>Actions</th>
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
                        <td>
                          {Number(product.price || 0).toLocaleString("en-IN", {
                            style: "currency",
                            currency: "INR",
                          })}
                        </td>
                        <td>{product.stockQuantity ?? "Not available"}</td>
                        <td>
                          <span
                            className={`badge ${
                              product.available ? "bg-success" : "bg-danger"
                            }`}
                          >
                            {product.available ? "Available" : "Out of Stock"}
                          </span>
                        </td>
                        <td>
                          <div className="seller-product-actions">
                            <Link
                              className="btn btn-outline-secondary btn-sm"
                              to={`/product/${product.id}`}
                            >
                              View
                            </Link>
                            <Link
                              className="btn btn-primary btn-sm"
                              to={`/product/update/${product.id}`}
                            >
                              Update
                            </Link>
                            <button
                              className="btn btn-danger btn-sm"
                              type="button"
                              onClick={() => deleteProduct(product.id)}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}
      </section>
    </main>
  );
};

export default SellerDashboard;
