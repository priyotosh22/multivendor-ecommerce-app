import { useEffect, useState } from "react";
import axios from "axios";
import { useLocation, useNavigate } from "react-router-dom";
import LocationButton from "./LocationButton";

const THEME_CLASSES = ["light-theme", "dark-theme"];

const THEME_VALUES = {
  "light-theme": {
    rootBackground: "rgb(60, 105, 159)",
    bodyBackground: "rgb(60, 105, 159)",
    navbarBackground: "#0077B6",
    navbarText: "#111827",
    paragraphColor: "#111827",
    cardBackground: "#ffffff",
    cartBackground: "#ffffff",
    quantityColor: "#111827",
    buttonColor: "#111827",
    searchBackground: "#ffffff",
    categoryHover: "#eef6ff",
    cardBorder: "rgba(213, 217, 217, 0.95)",
    inputBackground: "#ffffff",
    colorScheme: "light",
  },
  "dark-theme": {
    rootBackground: "#121617",
    bodyBackground: "#121617",
    navbarBackground: "rgba(18, 22, 23, 0.94)",
    navbarText: "#f8fafc",
    paragraphColor: "#f8fafc",
    cardBackground: "#151a1b",
    cartBackground: "#171d1e",
    quantityColor: "#f8fafc",
    buttonColor: "#f8fafc",
    searchBackground: "#1f2729",
    categoryHover: "#263235",
    cardBorder: "rgba(148, 163, 184, 0.22)",
    inputBackground: "transparent",
    colorScheme: "dark",
  },
};

const setImportantStyle = (element, property, value) => {
  element?.style.setProperty(property, value, "important");
};

const applyTheme = (nextTheme) => {
  const values = THEME_VALUES[nextTheme] || THEME_VALUES["light-theme"];
  const root = document.getElementById("root");
  document.documentElement.classList.remove(...THEME_CLASSES);
  document.body.classList.remove(...THEME_CLASSES);
  root?.classList.remove(...THEME_CLASSES);

  document.documentElement.classList.add(nextTheme);
  document.body.classList.add(nextTheme);
  root?.classList.add(nextTheme);

  document.documentElement.dataset.theme = nextTheme;
  document.body.dataset.theme = nextTheme;
  localStorage.setItem("theme", nextTheme);

  const themedElements = [document.documentElement, document.body, root].filter(Boolean);
  themedElements.forEach((element) => {
    element.style.setProperty("--root_background", values.rootBackground);
    element.style.setProperty("--body_background", values.bodyBackground);
    element.style.setProperty("--navbar_background", values.navbarBackground);
    element.style.setProperty("--navbar_text", values.navbarText);
    element.style.setProperty("--para-clr", values.paragraphColor);
    element.style.setProperty("--card-bg-clr", values.cardBackground);
    element.style.setProperty("--cart_body_color", values.cartBackground);
    element.style.setProperty("--quantity-clr", values.quantityColor);
    element.style.setProperty("--button-clr", values.buttonColor);
    element.style.setProperty("--search_result-bg", values.searchBackground);
    element.style.setProperty("--category-hvr", values.categoryHover);
    element.style.setProperty("color-scheme", values.colorScheme);
  });

  setImportantStyle(document.documentElement, "background-color", values.bodyBackground);
  setImportantStyle(document.body, "background-color", values.bodyBackground);
  setImportantStyle(document.body, "color", values.paragraphColor);
  setImportantStyle(root, "background-color", values.rootBackground);
  setImportantStyle(root, "color", values.paragraphColor);

  document.querySelectorAll(".navbar").forEach((element) => {
    setImportantStyle(element, "background-color", values.navbarBackground);
    setImportantStyle(element, "color", values.navbarText);
  });

  document.querySelectorAll(".grid, .containers, .cart-container, .update-product-container").forEach((element) => {
    setImportantStyle(element, "background", values.bodyBackground);
    setImportantStyle(element, "background-color", values.bodyBackground);
    setImportantStyle(element, "color", values.paragraphColor);
  });

  document.querySelectorAll(".card, .right-column, .shopping-cart").forEach((element) => {
    setImportantStyle(element, "background-color", values.cardBackground);
    setImportantStyle(element, "border-color", values.cardBorder);
    setImportantStyle(element, "color", values.paragraphColor);
  });

  document
    .querySelectorAll("h1, h2, h3, h4, h5, h6, p, .card-title, .card-text")
    .forEach((element) => {
      setImportantStyle(element, "color", values.paragraphColor);
    });

  document.querySelectorAll(".navbar a, .navbar span, .navbar li, .navbar i, .navbar button").forEach((element) => {
    setImportantStyle(element, "color", values.navbarText);
  });

  document.querySelectorAll(".theme-btn").forEach((element) => {
    setImportantStyle(element, "background-color", nextTheme === "dark-theme" ? "#0f172a" : "#fff7ed");
    setImportantStyle(element, "border-color", nextTheme === "dark-theme" ? "#f59e0b" : "#f59e0b");
    setImportantStyle(element, "color", nextTheme === "dark-theme" ? "#fbbf24" : "#92400e");
    setImportantStyle(element, "box-shadow", "0 0 0 3px rgba(245, 158, 11, 0.2), 0 8px 18px rgba(15, 23, 42, 0.2)");
  });

  document.querySelectorAll(".theme-btn i").forEach((element) => {
    setImportantStyle(element, "color", nextTheme === "dark-theme" ? "#fbbf24" : "#92400e");
  });

  document.querySelectorAll(".cart .form-control, .list-group-item").forEach((element) => {
    setImportantStyle(element, "background-color", values.searchBackground);
    setImportantStyle(element, "color", values.paragraphColor);
  });
};

const Navbar = ({ onSelectCategory, onSearch }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const getInitialTheme = () => {
    const storedTheme = localStorage.getItem("theme");
    return THEME_CLASSES.includes(storedTheme) ? storedTheme : "light-theme";
  };
  const [selectedCategory, setSelectedCategory] = useState("");
  const [theme, setTheme] = useState(getInitialTheme());
  const [input, setInput] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [noResults, setNoResults] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(() =>
    Boolean(localStorage.getItem("token")),
  );
  const [userRole, setUserRole] = useState(() => localStorage.getItem("role") || "");
  const [userStatus, setUserStatus] = useState(() => localStorage.getItem("status") || "");

  useEffect(() => {
    setIsLoggedIn(Boolean(localStorage.getItem("token")));
    setUserRole(localStorage.getItem("role") || "");
    setUserStatus(localStorage.getItem("status") || "");
  }, [location.pathname]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async (value) => {
    try {
      const response = await axios.get("http://localhost:8080/api/products");
      setSearchResults(response.data);
      console.log(response.data);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  const handleChange = async (value) => {
    setInput(value);
    if (value.length >= 1) {
      setShowSearchResults(true);
      try {
        const response = await axios.get(
          `http://localhost:8080/api/products/search?keyword=${value}`,
        );
        setSearchResults(response.data);
        setNoResults(response.data.length === 0);
        console.log(response.data);
      } catch (error) {
        console.error("Error searching:", error);
      }
    } else {
      setShowSearchResults(false);
      setSearchResults([]);
      setNoResults(false);
    }
  };
  const handleCategorySelect = (category) => {
    setSelectedCategory(category);
    onSelectCategory(category);
  };
  const toggleTheme = () => {
    const newTheme = theme === "dark-theme" ? "light-theme" : "dark-theme";
    applyTheme(newTheme);
    setTheme(newTheme);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("status");
    localStorage.removeItem("userId");
    localStorage.removeItem("email");
    localStorage.removeItem("shopName");
    localStorage.removeItem("phone");
    localStorage.removeItem("address");
    localStorage.removeItem("authRedirect");
    setIsLoggedIn(false);
    window.location.href = "/";
  };

  const handleCartClick = (e) => {
    if (localStorage.getItem("token")) {
      return;
    }

    e.preventDefault();
    localStorage.setItem("authRedirect", "/cart");
    alert("Please login or create an account to view your cart.");
    navigate("/login?redirect=%2Fcart");
  };

  useEffect(() => {
    applyTheme(theme);
    const timeoutId = window.setTimeout(() => applyTheme(theme), 250);

    return () => window.clearTimeout(timeoutId);
  }, [theme]);

  const categories = [
    "Laptop",
    "Headphone",
    "Mobile",
    "Electronics",
    "Toys",
    "Fashion",
  ];
  const canManageProducts =
    isLoggedIn &&
    (userRole === "ADMIN" || (userRole === "SELLER" && userStatus === "ACTIVE"));

  return (
    <>
      <header>
        <nav className="navbar navbar-expand-lg fixed-top">
          <div className="container-fluid">
            {/* <a className="navbar-brand" href="https://telusko.com/">
              Telusko
            </a> */}
            {/* <button
              className="navbar-toggler"
              type="button"
              data-bs-toggle="collapse"
              data-bs-target="#navbarSupportedContent"
              aria-controls="navbarSupportedContent"
              aria-expanded="false"
              aria-label="Toggle navigation"
            >
              <span className="navbar-toggler-icon"></span>
            </button> */}
            <div
              className="collapse navbar-collapse"
              id="navbarSupportedContent"
            >
              <ul className="navbar-nav me-auto mb-2 mb-lg-0">
                {isLoggedIn ? (
                  <button
                    type="button"
                    className="btn btn-outline-danger ms-3"
                    onClick={handleLogout}
                  >
                    Logout
                  </button>
                ) : (
                  <a href="/login" className="btn btn-outline-primary ms-3">
                    Login
                  </a>
                )}
                <li className="nav-item">
                  <a className="nav-link active" aria-current="page" href="/">
                    Home
                  </a>
                </li>
                {canManageProducts && (
                  <li className="nav-item">
                    <a className="nav-link" href="/seller">
                      Seller Dashboard
                    </a>
                  </li>
                )}

                <li className="nav-item dropdown">
                  <a
                    className="nav-link dropdown-toggle"
                    href="/"
                    role="button"
                    data-bs-toggle="dropdown"
                    aria-expanded="false"
                  >
                    Categories
                  </a>

                  <ul className="dropdown-menu">
                    {categories.map((category) => (
                      <li key={category}>
                        <button
                          className="dropdown-item"
                          onClick={() => handleCategorySelect(category)}
                        >
                          {category}
                        </button>
                      </li>
                    ))}
                  </ul>
                </li>

                <li className="nav-item"></li>
              </ul>
              <button className="theme-btn" onClick={() => toggleTheme()}>
                {theme === "dark-theme" ? (
                  <i className="bi bi-moon-fill"></i>
                ) : (
                  <i className="bi bi-sun-fill"></i>
                )}
              </button>
              {isLoggedIn && (
                <LocationButton role="customer" label="Location" />
              )}
              <div className="d-flex align-items-center cart">
                <a
                  href="/cart"
                  className="nav-link text-dark"
                  onClick={handleCartClick}
                >
                  <i
                    className="bi bi-cart me-2"
                    style={{ display: "flex", alignItems: "center" }}
                  >
                    Cart
                  </i>
                </a>
                {/* <form className="d-flex" role="search" onSubmit={handleSearch} id="searchForm"> */}
                <input
                  className="form-control me-2"
                  type="search"
                  placeholder="Search"
                  aria-label="Search"
                  value={input}
                  onChange={(e) => handleChange(e.target.value)}
                  onFocus={() => setSearchFocused(true)} // Set searchFocused to true when search bar is focused
                  onBlur={() => setSearchFocused(false)} // Set searchFocused to false when search bar loses focus
                />
                {showSearchResults && (
                  <ul className="list-group">
                    {searchResults.length > 0
                      ? searchResults.map((result) => (
                          <li key={result.id} className="list-group-item">
                            <a
                              href={`/product/${result.id}`}
                              className="search-result-link"
                            >
                              <span>{result.name}</span>
                            </a>
                          </li>
                        ))
                      : noResults && (
                          <p className="no-results-message">
                            No Prouduct with such Name
                          </p>
                        )}
                  </ul>
                )}
                {/* <button
                  className="btn btn-outline-success"
                  onClick={handleSearch}
                >
                  Search Products
                </button> */}
                {/* </form> */}
                <div />
              </div>
            </div>
          </div>
        </nav>
      </header>
    </>
  );
};

export default Navbar;
