
import { useEffect, useState } from "react";
import { getProducts } from "../services/productService";
import { adaptProducts } from "../utils/productAdapter";

const useProducts = (params = {}) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const query = JSON.stringify(params);

  useEffect(() => {
    let cancelled = false;

    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getProducts(JSON.parse(query));

        if (!cancelled) {
          setProducts(adaptProducts(data.products));
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              "Unable to load products. Please try again."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchProducts();

    return () => {
      cancelled = true;
    };
  }, [query]);

  return { products, loading, error };
};

export default useProducts;
