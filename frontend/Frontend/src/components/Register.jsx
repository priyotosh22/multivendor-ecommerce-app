import { useEffect, useState } from "react";
import axios from "axios";

const Register = () => {
  const [user, setUser] = useState({
    name: "",
    email: "",
    password: "",
  });

  const getRedirectPath = () => {
    const params = new URLSearchParams(window.location.search);
    const redirectPath =
      params.get("redirect") || localStorage.getItem("authRedirect") || "/";

    return redirectPath.startsWith("/") && !redirectPath.startsWith("//")
      ? redirectPath
      : "/";
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const redirectPath = params.get("redirect");

    if (redirectPath) {
      localStorage.setItem("authRedirect", redirectPath);
    }
  }, []);

  const registerHandler = async (e) => {
    e.preventDefault();

    try {
      await axios.post("http://localhost:8080/api/auth/register-customer", user);

      const loginResponse = await axios.post(
        "http://localhost:8080/api/auth/login",
        {
          email: user.email,
          password: user.password,
        },
      );

      localStorage.setItem("token", loginResponse.data.token);
      localStorage.setItem("role", loginResponse.data.role || "CUSTOMER");
      localStorage.setItem("status", loginResponse.data.status || "ACTIVE");

      const redirectPath = getRedirectPath();
      localStorage.removeItem("authRedirect");

      alert("Account created successfully");
      window.location.href = redirectPath;
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.response?.data ||
        "Registration failed";

      const lowerMessage = String(message).toLowerCase();
      if (
        lowerMessage.includes("already exists") ||
        lowerMessage.includes("already created")
      ) {
        alert("Account already created. Please login.");
        window.location.href = "http://localhost:5173/login";
        return;
      }

      alert(message);
      console.log(error);
    }
  };

  return (
    <div className="container mt-5">
      <form onSubmit={registerHandler} style={{ maxWidth: "400px", margin: "auto" }}>
        <h2>Create Account with Email</h2>

        <input
          className="form-control mb-3"
          placeholder="Enter name"
          value={user.name}
          onChange={(e) => setUser({ ...user, name: e.target.value })}
        />

        <input
          className="form-control mb-3"
          type="email"
          placeholder="Enter email"
          value={user.email}
          onChange={(e) => setUser({ ...user, email: e.target.value })}
        />

        <input
          className="form-control mb-3"
          type="password"
          placeholder="Enter password"
          value={user.password}
          onChange={(e) => setUser({ ...user, password: e.target.value })}
        />

        <button className="btn btn-success w-100" type="submit">
          Create Account
        </button>
      </form>
    </div>
  );
};

export default Register;
