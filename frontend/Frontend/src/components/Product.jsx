import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useContext, useEffect } from "react";
import { useState } from "react";
import AppContext from "../Context/Context";
import axios from "../axios";
// import UpdateProduct from "./UpdateProduct";
const Product = () => {
  const { id } = useParams();
  const { addToCart } = useContext(AppContext);
  const [product, setProduct] = useState(null);
  const [imageUrl, setImageUrl] = useState("");
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await axios.get(
          `http://localhost:8080/api/product/${id}`
        );
        setProduct(response.data);
        if (response.data.imageName) {
          fetchImage();
        }
      } catch (error) {
        console.error("Error fetching product:", error);
      }
    };

    const fetchImage = async () => {
      const response = await axios.get(
        `http://localhost:8080/api/product/${id}/image`,
        { responseType: "blob" }
      );
      setImageUrl(URL.createObjectURL(response.data));
    };

    fetchProduct();
  }, [id]);

  const requireLogin = () => {
    if (localStorage.getItem("token")) {
      return true;
    }

    const redirectPath = `${location.pathname}${location.search}`;
    localStorage.setItem("authRedirect", redirectPath);
    alert("Please login or create an account to continue.");
    navigate(`/login?redirect=${encodeURIComponent(redirectPath)}`);
    return false;
  };

  const handlAddToCart = () => {
    if (!requireLogin()) {
      return;
    }

    addToCart(product);
    alert("Product added to cart");
  };

  const handleBuyNow = () => {
    if (!requireLogin()) {
      return;
    }

    navigate("/checkout", {
      state: {
        mode: "buyNow",
        items: [{ ...product, quantity: 1 }],
      },
    });
  };
  if (!product) {
    return (
      <h2 className="text-center" style={{ padding: "10rem" }}>
        Loading...
      </h2>
    );
  }
  return (
    <>
      <div className="containers">
        <img
          className="left-column-img"
          src={imageUrl}
          alt={product.imageName}
        />

        <div className="right-column">
          <div className="product-description">
            <span>{product.category}</span>
            <h1>{product.name}</h1>
            <h5>{product.brand}</h5>
            <p>{product.desc}</p>
          </div>

          <div className="product-price">
            <span>{"$" + product.price}</span>
            <button
              className={`cart-btn ${
                !product.available ? "disabled-btn" : ""
              }`}
              onClick={handlAddToCart}
              disabled={!product.available}
            >
              {product.available ? "Add to cart" : "Out of Stock"}
            </button>
            <button
              className={`cart-btn ${
                !product.available ? "disabled-btn" : ""
              }`}
              onClick={handleBuyNow}
              disabled={!product.available}
              style={{ marginLeft: "10px" }}
            >
              Buy Now
            </button>
            <h6>
              Stock Available :{" "}
              <i style={{ color: "green", fontWeight: "bold" }}>
                {product.stockQuantity}
              </i>
            </h6>
            <p className="release-date">
              <h6>Product listed on:</h6>
              <i> {new Date(product.releaseDate).toLocaleDateString()}</i>
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default Product;
