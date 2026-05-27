import "./App.css";
import { useState } from "react";
import Home from "./components/Home";
import Register from "./components/Register";
import Login from "./components/Login.jsx";
import OAuthSuccess from "./components/OAuthSuccess";
import Navbar from "./components/Navbar";
import Cart from "./components/Cart.jsx";
import AddProduct from "./components/AddProduct";
import Product from "./components/Product";
import Checkout from "./components/Checkout";
import AdminDashboard from "./components/AdminDashboard";
import SellerDashboard from "./components/SellerDashboard";
import SellerRegister from "./components/SellerRegister";
import { BrowserRouter, Navigate, Routes, Route } from "react-router-dom";

import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";

const RequireProductManager = ({ children }) => {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");
  const status = localStorage.getItem("status");
  const canManageProducts =
    Boolean(token) && (role === "ADMIN" || (role === "SELLER" && status === "ACTIVE"));

  if (!token) {
    localStorage.setItem("authRedirect", "/seller");
    return <Navigate to="/login?redirect=%2Fseller" replace />;
  }

  if (!canManageProducts) {
    return <Navigate to="/" replace />;
  }

  return children;
};

function App() {
  const [cart, setCart] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("");

  const handleCategorySelect = (category) => {
    setSelectedCategory(category);
    console.log("Selected category:", category);
  };
  const addToCart = (product) => {
    const existingProduct = cart.find((item) => item.id === product.id);
    if (existingProduct) {
      setCart(
        cart.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      );
    } else {
      setCart([...cart, { ...product, quantity: 1 }]);
    }
  };

  return (
    <BrowserRouter>
      <Navbar onSelectCategory={handleCategorySelect} />
      <Routes>
        <Route
          path="/"
          element={
            <Home addToCart={addToCart} selectedCategory={selectedCategory} />
          }
        />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/seller" element={<SellerDashboard />} />
        <Route path="/seller-register" element={<SellerRegister />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/oauth-success" element={<OAuthSuccess />} />
        <Route
          path="/add_product"
          element={
            <RequireProductManager>
              <AddProduct />
            </RequireProductManager>
          }
        />
        <Route
          path="/product/update/:id"
          element={
            <RequireProductManager>
              <AddProduct />
            </RequireProductManager>
          }
        />
        <Route path="/product" element={<Product />} />
        <Route path="/product/:id" element={<Product />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
