import React, { useState, useContext, useEffect  } from "react";
import axios from "../axios";
import { useNavigate, useParams } from "react-router-dom";
import AppContext from "../Context/Context";

const AddProduct = () => {
  const { refreshData } = useContext(AppContext);
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;
  const [product, setProduct] = useState({
    name: "",
    brand: "",
    desc: "",
    price: "",
    category: "",
    stockQuantity: "",
    releaseDate: "",

    available: false,
  });
  const [image, setImage] = useState(null);
  useEffect(() => {
  if (isEdit) {
    axios.get(`/product/${id}`).then((res) => {
      setProduct({
        ...res.data,
        releaseDate: res.data.releaseDate?.split("T")[0] || ""
      });
    });
  }
}, [id]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setProduct({ ...product, [name]: value });
  };

  const handleImageChange = (e) => {
    setImage(e.target.files[0]);
    // setProduct({...product, image: e.target.files[0]})
  };

  const submitHandler = (event) => {
    event.preventDefault();
    
    // Validation
    if (
  !product.name.trim() ||
  !product.brand.trim() ||
  product.price === "" ||
  !product.category ||
  product.stockQuantity === "" ||
  !image
) {
  alert("Please fill all required fields including an image");
  return;
}

    // Convert numeric fields to proper types
    const productData = {
      ...product,
      price: product.price.toString(), // good for BigDecimal
      stockQuantity: Number(product.stockQuantity)
    };

    const formData = new FormData();
    formData.append("imageFile", image);
    formData.append(
      "product",
      new Blob([JSON.stringify(productData)], { type: "application/json" })
    );

    //Use POST for add, PUT for update.
    const request = isEdit
  ? axios.put(`/product/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    })
  : axios.post(`/product`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

request
  .then((response) => {
    alert(isEdit ? "Product updated successfully" : "Product added successfully");
    // Reset form
    setProduct({
      name: "",
      brand: "",
      desc: "",
      price: "",
      category: "",
      stockQuantity: "",
      releaseDate: "",
      available: false,
    });
    setImage(null);
    refreshData();
    navigate(localStorage.getItem("role") === "ADMIN" ? "/admin" : "/seller");
  })
  .catch((error) => {
    console.error("Error adding product:", error);
    alert("Error adding product: " + (error.response?.data?.message || error.message));
  });
  };

  return (
    <div className="container">
    <div className="center-container">
      <form className="row g-3 pt-5" onSubmit={submitHandler}>
        <div className="col-md-6">
          <label className="form-label">
            <h6>Name</h6>
          </label>
          <input
            type="text"
            className="form-control"
            placeholder="Product Name"
            onChange={handleInputChange}
            value={product.name}
            name="name"
          />
        </div>
        <div className="col-md-6">
          <label className="form-label">
            <h6>Brand</h6>
          </label>
          <input
            type="text"
            name="brand"
            className="form-control"
            placeholder="Enter your Brand"
            value={product.brand}
            onChange={handleInputChange}
            id="brand"
          />
        </div>
        <div className="col-12">
          <label className="form-label">
            <h6>Description</h6>
          </label>
          <input
            type="text"
            className="form-control"
            placeholder="Add product description"
            value={product.desc}
            name="desc"
            onChange={handleInputChange}
            id="desc"
          />
        </div>
        <div className="col-5">
          <label className="form-label">
            <h6>Price</h6>
          </label>
          <input
            type="number"
            className="form-control"
            placeholder="Eg: $1000"
            onChange={handleInputChange}
            value={product.price}
            name="price"
            id="price"
          />
        </div>
     
           <div className="col-md-6">
          <label className="form-label">
            <h6>Category</h6>
          </label>
          <select
            className="form-select"
            value={product.category}
            onChange={handleInputChange}
            name="category"
            id="category"
          >
            <option value="">Select category</option>
            <option value="Laptop">Laptop</option>
            <option value="Headphone">Headphone</option>
            <option value="Mobile">Mobile</option>
            <option value="Electronics">Electronics</option>
            <option value="Toys">Toys</option>
            <option value="Fashion">Fashion</option>
          </select>
        </div>

        <div className="col-md-4">
          <label className="form-label">
            <h6>Stock Quantity</h6>
          </label>
          <input
            type="number"
            className="form-control"
            placeholder="Stock Remaining"
            onChange={handleInputChange}
            value={product.stockQuantity}
            name="stockQuantity"
            // value={`${stockAlert}/${stockQuantity}`}
            id="stockQuantity"
          />
        </div>
        <div className="col-md-4">
          <label className="form-label">
            <h6>Release Date</h6>
          </label>
          <input
            type="date"
            className="form-control"
            value={product.releaseDate}
            name="releaseDate"
            onChange={handleInputChange}
            id="releaseDate"
          />
        </div>
        {/* <input className='image-control' type="file" name='file' onChange={(e) => setProduct({...product, image: e.target.files[0]})} />
    <button className="btn btn-primary" >Add Photo</button>  */}
        <div className="col-md-4">
          <label className="form-label">
            <h6>Image</h6>
          </label>
          <input
            className="form-control"
            type="file"
            onChange={handleImageChange}
          />
        </div>
        <div className="col-12">
          <div className="form-check">
            <input
              className="form-check-input"
              type="checkbox"
              name="available"
              id="gridCheck"
              checked={product.available}
              onChange={(e) =>
                setProduct({ ...product, available: e.target.checked })
              }
            />
            <label className="form-check-label">Product Available</label>
          </div>
        </div>
        <div className="col-12">
          <button
            type="submit"
            className="btn btn-primary"
            // onClick={submitHandler}
          >
            {isEdit ? "Update Product" : "Submit"}
          </button>
        </div>
      </form>
    </div>
    </div>
  );
};

export default AddProduct;
