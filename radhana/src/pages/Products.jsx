import React, { useState, useEffect, useContext, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Star, ShoppingCart, ChevronLeft, ChevronRight } from "lucide-react";
import { useCart } from "../context/CartContext";
import { ProductContext } from "../context/ProductsContext";
import { AuthContext } from "../context/AuthContext";

// ── Image Slider sub-component ──────────────────────────────────────────────
const ProductImageSlider = ({ images = [], alt = "" }) => {
  const [current, setCurrent] = useState(0);
  const validImages = images.filter(Boolean);

  const prev = (e) => {
    e.stopPropagation();
    setCurrent((c) => (c - 1 + validImages.length) % validImages.length);
  };
  const next = (e) => {
    e.stopPropagation();
    setCurrent((c) => (c + 1) % validImages.length);
  };

  if (validImages.length === 0) {
    return (
      <div className="w-full h-full bg-gray-100 flex items-center justify-center">
        <span className="text-gray-400 text-sm">No Image</span>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full group/slider">
      {/* Image */}
      <img
        src={validImages[current]}
        alt={`${alt} ${current + 1}`}
        className="w-full h-full object-cover transition-opacity duration-300"
        onError={(e) =>
          (e.target.src =
            "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Crect fill='%23f0f0f0' width='300' height='300'/%3E%3C/svg%3E")
        }
      />

      {/* Arrows — only show if more than 1 image */}
      {validImages.length > 1 && (
        <>
          <button
            onClick={prev}
            className="absolute left-1 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white rounded-full p-1 opacity-0 group-hover/slider:opacity-100 transition-opacity"
          >
            <ChevronLeft size={16} />
          </button>
          <button
            onClick={next}
            className="absolute right-1 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white rounded-full p-1 opacity-0 group-hover/slider:opacity-100 transition-opacity"
          >
            <ChevronRight size={16} />
          </button>

          {/* Dot indicators */}
          <div className="absolute bottom-2 left-0 right-0 flex justify-center gap-1.5">
            {validImages.map((_, i) => (
              <button
                key={i}
                onClick={(e) => { e.stopPropagation(); setCurrent(i); }}
                className={`rounded-full transition-all ${
                  i === current
                    ? "bg-white w-4 h-2"
                    : "bg-white/60 w-2 h-2"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
};
// ────────────────────────────────────────────────────────────────────────────

const Products = () => {
  const { addToCart } = useCart();
  const { fetchProducts } = useContext(ProductContext);
  const { isLoggedIn } = useContext(AuthContext);
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [error, setError] = useState(false);
  const [serverError, setServerError] = useState("");
  const [addedToCart, setAddedToCart] = useState(null);

  const handleAddToCart = (product) => {
    if (!isLoggedIn) { navigate("/login"); return; }
    try {
      addToCart(product);
      setAddedToCart(product.name);
      setTimeout(() => setAddedToCart(null), 2000);
    } catch (err) {
      setServerError("Failed to add item to cart");
    }
  };

  const loadProducts = async () => {
    try {
      const data = await fetchProducts();
      if (Array.isArray(data) && data.length > 0) {
        setProducts(data);
        setError(false);
        setServerError("");
      } else {
        setProducts([]);
        setError(true);
        setServerError("No products available at the moment.");
      }
    } catch (error) {
      setError(true);
      setProducts([]);
      setServerError("Unable to connect to the server. Please try again later.");
    }
  };

  useEffect(() => { loadProducts(); }, []);

  const [filteredProducts, setFilteredProducts] = useState([]);
  const [sortBy, setSortBy] = useState("popular");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [categories, setCategories] = useState(["All"]);

  useEffect(() => {
    if (products.length > 0) {
      const uniqueCategories = ["All", ...new Set(products.map((p) => p.category))];
      setCategories(uniqueCategories);
    }
  }, [products]);

  useEffect(() => {
    let result = products;
    if (categoryFilter !== "All") result = result.filter((p) => p.category === categoryFilter);
    if (sortBy === "price-low") result = [...result].sort((a, b) => a.price - b.price);
    else if (sortBy === "price-high") result = [...result].sort((a, b) => b.price - a.price);
    else if (sortBy === "rating") result = [...result].sort((a, b) => b.rating - a.rating);
    setFilteredProducts(result);
  }, [sortBy, categoryFilter, products]);

  return (
    <main>
      <section className="bg-gradient-to-r from-blue-50 to-pink-50 py-12 px-6 md:px-8 lg:px-12">
        <div className="container mx-auto">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-2">Our Products</h1>
          <p className="text-gray-600">Explore our collection of beautifully laser-engraved items</p>
        </div>
      </section>

      {addedToCart && (
        <div className="fixed top-20 right-6 bg-green-600 text-white px-6 py-3 rounded-lg shadow-lg z-50 animate-pulse">
          ✓ {addedToCart} added to cart!
        </div>
      )}

      <section className="py-12 px-6 md:px-8 lg:px-12 bg-white">
        <div className="container mx-auto">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Sidebar */}
            <div className="lg:w-72">
              <div className="sticky top-20">
                <div className="mb-8 bg-gray-50 p-5 rounded-xl">
                  <h3 className="font-bold text-gray-800 mb-4">Categories</h3>
                  <div className="space-y-2">
                    {categories.map((cat) => (
                      <button
                        key={cat}
                        onClick={() => setCategoryFilter(cat)}
                        className={`block w-full text-left px-3 py-2 rounded-lg transition ${
                          categoryFilter === cat ? "bg-blue-600 text-white font-medium" : "text-gray-700 hover:bg-gray-200"
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Products Grid */}
            <div className="flex-1">
              <div className="flex justify-between items-center mb-8 pb-4 border-b border-gray-200">
                <p className="text-gray-600">
                  Showing <span className="font-bold">{filteredProducts.length}</span> products
                </p>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="border-2 border-gray-200 px-4 py-2 rounded-lg focus:outline-none focus:border-blue-600"
                >
                  <option value="popular">Most Popular</option>
                  <option value="rating">Highest Rated</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {error ? (
                  <div className="col-span-full text-center py-16">
                    <div className="bg-red-50 border-2 border-red-200 rounded-lg p-8 inline-block">
                      <p className="text-xl text-red-700 font-semibold">⚠️ Server Error</p>
                      <p className="text-red-600 mt-2">{serverError}</p>
                    </div>
                  </div>
                ) : filteredProducts.length === 0 ? (
                  <div className="col-span-full text-center py-16">
                    <p className="text-xl text-gray-600 font-semibold">No Products Available</p>
                    <p className="text-gray-500 mt-2">Try adjusting your filters.</p>
                  </div>
                ) : (
                  filteredProducts.map((product) => (
                    <div
                      key={product._id || product.id}
                      className="bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition group"
                    >
                      {/* Image Slider */}
                      <div className="relative overflow-hidden bg-gray-100 h-48">
                        <ProductImageSlider
                          images={product.imageUrls || product.images || []}
                          alt={product.name}
                        />
                        <div className="absolute top-3 right-3 bg-red-600 text-white px-3 py-1 rounded-full text-sm font-bold z-10">
                          Popular
                        </div>
                      </div>

                      <div className="p-4">
                        <p className="text-xs text-blue-600 font-semibold mb-1">{product.category}</p>
                        <h3 className="font-bold text-gray-800 mb-2 line-clamp-2">{product.name}</h3>
                        <div className="flex items-center gap-1 mb-3">
                          <div className="flex gap-0.5">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                size={14}
                                className={i < Math.floor(product.rating) ? "text-amber-400 fill-amber-400" : "text-gray-300"}
                              />
                            ))}
                          </div>
                          <span className="text-xs text-gray-600 ml-1">{product.rating} ({product.reviews})</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-2xl font-bold text-red-600">Rs. {product.price}</span>
                          <button
                            onClick={() => handleAddToCart(product)}
                            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition flex items-center gap-2"
                          >
                            <ShoppingCart size={18} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 px-6 md:px-8 lg:px-12 bg-blue-50">
        <div className="container mx-auto text-center">
          <h2 className="text-3xl font-bold text-gray-800 mb-3">Don't Find What You're Looking For?</h2>
          <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
            We can create custom designs for any product. Get in touch for a personalized quote!
          </p>
          <Link to="/contact" className="inline-block bg-blue-600 text-white px-8 py-3 rounded-lg font-bold hover:bg-blue-700 transition">
            Request Custom Design
          </Link>
        </div>
      </section>
    </main>
  );
};

export default Products;
