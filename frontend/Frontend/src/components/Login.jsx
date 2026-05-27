import { useEffect, useState } from "react";
import axios from "axios";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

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
    const accountExists = params.get("accountExists") === "true";
    const redirectPath = params.get("redirect");

    if (redirectPath) {
      localStorage.setItem("authRedirect", redirectPath);
    }

    if (accountExists) {
      const cleanLoginUrl = redirectPath
        ? `/login?redirect=${encodeURIComponent(redirectPath)}`
        : "/login";

      window.history.replaceState(null, "", cleanLoginUrl);
      alert("Account already exists. Please login with your email and password.");
    }
  }, []);

  const handleGoogleSignup = () => {
    window.location.href = "http://localhost:8080/oauth2/authorization/google";
  };

  const handleGithubSignup = () => {
    window.location.href = "http://localhost:8080/oauth2/authorization/github";
  };

  // const handleFacebookSignup = () => {
  //   window.location.href = "http://localhost:8080/oauth2/authorization/facebook";
  // };

  const loginHandler = async (e) => {
    e.preventDefault();
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("status");

    try {
      const response = await axios.post(
        "http://localhost:8080/api/auth/login",
        {
          email,
          password,
        },
      );

      // localStorage.setItem("user", JSON.stringify(response.data));
      // alert("Login successful");

      // if (response.data.role === "ADMIN") {
      //   window.location.href = "/admin";
      // } else if (response.data.role === "SELLER") {
      //   window.location.href = "/seller";
      // } else {
      //   window.location.href = "/";
      // }

      if (!response.data?.token) {
        throw new Error("Invalid email or password");
      }

      const role = response.data.role || "CUSTOMER";
      const status = response.data.status || "ACTIVE";

      localStorage.setItem("token", response.data.token);
      localStorage.setItem("role", role);
      localStorage.setItem("status", status);
      localStorage.setItem("userId", response.data.id || "");
      localStorage.setItem("email", response.data.email || email);
      localStorage.setItem("shopName", response.data.shopName || "");
      localStorage.setItem("phone", response.data.phone || "");
      localStorage.setItem("address", response.data.address || "");

      if (role === "ADMIN") {
        window.location.href = "/admin";
        return;
      }

      if (role === "SELLER") {
        if (status !== "ACTIVE") {
          alert("Waiting for admin approval");
        }
        window.location.href = "/seller";
        return;
      }

      const redirectPath = getRedirectPath();
      localStorage.removeItem("authRedirect");
      window.location.href = redirectPath;
    } catch (error) {
      localStorage.removeItem("token");
      localStorage.removeItem("role");
      localStorage.removeItem("status");
      const message = typeof error.response?.data === "string"
        ? error.response.data
        : error.response?.data?.message || error.message || "Invalid email or password";
      alert(message);
    }
  };

  return (
    <div className="container mt-5">
      <div style={{ maxWidth: "600px", margin: "auto" }}>
        {/* CREATE ACCOUNT SECTION - MAIN */}
        <div
          style={{
            backgroundColor: "#f8f9fa",
            padding: "40px",
            borderRadius: "8px",
            marginBottom: "30px",
          }}
        >
          <h2 className="text-center mb-4">Create Account</h2>

          {/* OAuth2 Buttons */}
          <button
            type="button"
            onClick={handleGoogleSignup}
            className="btn btn-outline-dark w-100 mb-3"
            style={{ padding: "10px" }}
          >
            <i className="fab fa-google"></i> Sign up with Google
          </button>
          <button
            type="button"
            onClick={handleGithubSignup}
            className="btn btn-outline-dark w-100 mb-3"
            style={{ padding: "10px" }}
          >
            <i className="fab fa-github"></i> Sign up with GitHub
          </button>
          {/* <button type="button" onClick={handleFacebookSignup} className="btn btn-outline-dark w-100 mb-4" style={{ padding: "10px" }}>
            <i className="fab fa-facebook"></i> Sign up with Facebook
          </button> */}

          <div style={{ textAlign: "center", margin: "20px 0", color: "#666" }}>
            or
          </div>

          {/* <a href="/register" className="btn btn-success w-100 mb-2" style={{ padding: "10px" }}>
            Create Account with Email
          </a> */}
          <a
            href={`/register?redirect=${encodeURIComponent(getRedirectPath())}`}
            className="btn btn-success w-100"
          >
            Create Account with Email
          </a>
          <p className="text-center text-muted small mt-3">
            <a href="/seller-register">Want to become a seller?</a>
          </p>
        </div>

        {/* LOGIN SECTION - SECONDARY */}
        <div
          style={{
            backgroundColor: "#fff",
            padding: "30px",
            borderRadius: "8px",
            border: "1px solid #ddd",
          }}
        >
          <h4 className="text-center mb-4">Already have an account?</h4>

          <form onSubmit={loginHandler}>
            <input
              type="email"
              className="form-control mb-3"
              placeholder="Enter email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <input
              type="password"
              className="form-control mb-3"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <button className="btn btn-primary w-100" type="submit">
              Login
            </button>
          </form>

          <p className="text-center text-muted small mt-3">
            <a href="/forgot-password">Forgot password?</a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
