import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

const OAuthSuccess = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const getRedirectPath = () => {
      const redirectPath = localStorage.getItem("authRedirect") || "/";

      return redirectPath.startsWith("/") && !redirectPath.startsWith("//")
        ? redirectPath
        : "/";
    };

    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");
    const role = params.get("role");
    const status = params.get("status");
    const accountExists = params.get("accountExists") === "true";
    const error = params.get("error");

    if (accountExists || error) {
      localStorage.removeItem("token");
      localStorage.removeItem("role");
      localStorage.removeItem("status");
      navigate(
        `/login?accountExists=true&redirect=${encodeURIComponent(
          getRedirectPath(),
        )}`,
      );
      return;
    }

    if (token) {
      localStorage.setItem("token", token);
      localStorage.setItem("role", role || "CUSTOMER");
      localStorage.setItem("status", status || "ACTIVE");

      const redirectPath = getRedirectPath();
      localStorage.removeItem("authRedirect");
      navigate(redirectPath);
    } else {
      navigate("/login");
    }
  }, [navigate]);

  return <h2>Logging in...</h2>;
};

export default OAuthSuccess;
