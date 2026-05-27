import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const SellerRegister = () => {
  const navigate = useNavigate();
  const [seller, setSeller] = useState({
    email: "",
    phone: "",
    password: "",
    shopName: "",
    address: "",
    status: "PENDING",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setSeller((currentSeller) => ({
      ...currentSeller,
      [name]: value,
    }));
  };

  const registerSellerHandler = async (e) => {
    e.preventDefault();

    try {
      await axios.post("http://localhost:8080/api/auth/register-seller", seller);
      alert("Seller request submitted. Waiting for admin approval.");
      navigate("/login");
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.response?.data ||
        "Seller registration failed";

      const lowerMessage = String(message).toLowerCase();
      if (
        lowerMessage.includes("already exists") ||
        lowerMessage.includes("already created")
      ) {
        alert("Account already created. Please login.");
        navigate("/login");
        return;
      }

      alert(message);
      console.log(error);
    }
  };

  return (
    <div className="container mt-5">
      <form
        onSubmit={registerSellerHandler}
        style={{ maxWidth: "450px", width: "100%", margin: "auto" }}
      >
        <h2 className="mb-4 text-center">Register as a Seller</h2>

        <input
          className="form-control mb-3"
          type="name"
          name="name"
          placeholder="Enter name"
          value={seller.name}
          onChange={handleChange}
          required
        />

        <input
          className="form-control mb-3"
          type="email"
          name="email"
          placeholder="Enter email"
          value={seller.email}
          onChange={handleChange}
          required
        />

        <input
          className="form-control mb-3"
          type="tel"
          name="phone"
          placeholder="Enter mobile number"
          value={seller.phone}
          onChange={handleChange}
          required
        />

        <input
          className="form-control mb-3"
          type="password"
          name="password"
          placeholder="Enter password"
          value={seller.password}
          onChange={handleChange}
          required
        />

        <input
          className="form-control mb-3"
          name="shopName"
          placeholder="Enter shop name"
          value={seller.shopName}
          onChange={handleChange}
          required
        />

        <textarea
          className="form-control mb-3"
          name="address"
          placeholder="Enter address"
          value={seller.address}
          onChange={handleChange}
          rows="3"
          required
        />

        <input
          className="form-control mb-3"
          name="status"
          value={seller.status}
          readOnly
        />

        <button className="btn btn-success w-100" type="submit">
          Submit Seller Request
        </button>
      </form>
    </div>
  );
};

export default SellerRegister;
