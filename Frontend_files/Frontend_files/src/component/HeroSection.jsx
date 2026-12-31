import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

function HeroSection() {
  const [productUrl, setProductUrl] = useState("");
  const navigate = useNavigate();

  const handleTrackNow = async () => {
    if (!productUrl.trim()) {
      alert("Please enter a product URL");
      return;
    }

    try {
      const apiBase = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");
      const response = await axios.post(`${apiBase}/home-search`, {
        url: productUrl.trim(), // must match backend: req.body.url
      });

      console.log("Backend response:", response.data);

      if (response.data && !response.data.error) {
        
        const raw = response.data;
        const product = {
          title: raw.Title,
          price: raw.Price,
          image: Array.isArray(raw.Image) ? raw.Image[0] : raw.Image, // if images array
          category: raw.Category,
          description: raw.Des,
          status: raw.Status, // false means available per backend comment
          originalUrl: productUrl.trim(),
        };

        
        navigate(
          `/product-details?url=${encodeURIComponent(productUrl.trim())}`,
          { state: product }
        );
      } else {
        alert("Failed to fetch product details. Please try again.");
      }
    } catch (error) {
      console.error("Fetch error:", error);
      alert("Failed to fetch product details. Please try again.");
    }
  };

  return (
    <div className="hero-wrapper">
      <section className="hero-section">
        <h1>Track Online Store Prices. Save Big.</h1>
        <p>Get notified when your favorite products drop in price!</p>
        <div>
          <input
            type="text"
            placeholder="Paste an Amazon Product URL"
            value={productUrl}
            onChange={(e) => setProductUrl(e.target.value)}
          />
          <button onClick={handleTrackNow}>Track Now</button>
        </div>
      </section>
    </div>
  );
}

export default HeroSection;