import React, { useEffect, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import axios from "axios";

function ProductDetails() {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const urlParam = searchParams.get("url"); 
  const [product, setProduct] = useState(location.state || null);
  const [email, setEmail] = useState("");
  const [notifyMsg, setNotifyMsg] = useState("");
  const [loading, setLoading] = useState(!location.state);

  
  useEffect(() => {
    if (!product && urlParam) {
      const fetchProduct = async () => {
        setLoading(true);
        try {
          const apiBase = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");
          const res = await axios.post(`${apiBase}/home-search`, {
            url: urlParam,
          });
          if (res.data && !res.data.error) {
            const raw = res.data;
            const normalized = {
              title: raw.Title,
              price: raw.Price,
              image: Array.isArray(raw.Image) ? raw.Image[0] : raw.Image,
              category: raw.Category,
              description: raw.Des,
              status: raw.Status,
              originalUrl: urlParam,
            };
            setProduct(normalized);
          }
        } catch (err) {
          console.error("Refetch failed:", err);
        } finally {
          setLoading(false);
        }
      };
      fetchProduct();
    }
  }, [product, urlParam]);

  useEffect(() => {
    if (!product) {
      // if no data and no way to recover, optionally redirect back
      // navigate("/", { replace: true });
    }
  }, [product, navigate]);

  const handleNotify = async () => {
    if (!email.trim()) {
      setNotifyMsg("Please enter your email.");
      return;
    }
    if (!product) {
      setNotifyMsg("No product to notify for.");
      return;
    }
    try {
      const apiBase = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");
      console.log(`notification for ${product.title} at ${product.price}`);
      const res = await axios.post(`${apiBase}/notify`, {
        email,
        Title: product.title,
        Price: product.price,
        url: product.originalUrl,
      });
      if (res.data?.message) {
        setNotifyMsg("You will be notified when the price drops.");
        alert("You will be Notified when the price drops");
      } else {
        setNotifyMsg("Failed to set notification. Try again.");
      }
    } catch (err) {
      console.error("Notify error:", err);
      setNotifyMsg(
        err.response?.data?.error || "Failed to set notification. Try again."
      );
    }
  };

  if (loading) {
    return <div className="product-details">Loading product...</div>;
  }

  if (!product) {
    return (
      <div className="product-details">
        <h2>No Product Data</h2>
        <button className="back-btn" onClick={() => navigate("/")}>
          Go Back
        </button>
      </div>
    );
  }

  const { title, price, image, category, description, status } = product;

  return (
    <div className="product-details">
      <h2>{title || "No Title Found"}</h2>
      {image ? (
        <img src={image} alt={title} style={{ maxWidth: "300px" }} />
      ) : (
        <p>No image</p>
      )}
      <p>
        <strong>Price:</strong> {price || "N/A"}
      </p>
      <p>
        <strong>Category:</strong> {category || "N/A"}
      </p>
      <p>
        <strong>Description:</strong> {description || "N/A"}
      </p>
      <p>
        <strong>Status:</strong>{" "}
        {status === false ? "Available" : "Out of Stock"}
      </p>

      <div className="notify-section">
        <input
          type="email"
          placeholder="Enter your email for alerts"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="notify-input"
        />
        <button className="notify-btn" onClick={handleNotify}>
          Notify Me
        </button>
      </div>
      {notifyMsg && <div className="notify-msg">{notifyMsg}</div>}
    </div>
  );
}

export default ProductDetails;