import axios from "axios";

// Create a dedicated Axios instance for product-related requests
const productApi = axios.create({
  // baseURL: "http://localhost:8080/api/products",
  baseURL: "https://avets-container-registry-145321618962.asia-south1.run.app/api/products",
});

// Attach JWT token to every request
productApi.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// API methods
export const getProducts = () => productApi.get("");
export const getNextProductId = () => productApi.get(`/next-id`);

export const getProductById = (id) => productApi.get(`/${id}`);

export const getCategory = (id) => productApi.get(`/categories`);

export const getSubCategory = (id) => productApi.get(`/subcategories`);

export const createProduct = (productData) => productApi.post("", productData);

export const updateProduct = (id, productData) =>
  productApi.put(`/${id}`, productData);

export const deleteProduct = (id) => productApi.delete(`/${id}`);

// Reserve stock for a product
export const reserveProductStock = (productId, data) =>
  productApi.post(`/reserve/${productId}`, data);

export const dereserveProductStock = (productId, data) =>
  productApi.post(`/dereserve/${productId}`, data);

export const searchProducts = async (query) => {
  const res = await productApi.get(`/search?q=${encodeURIComponent(query)}`);
  return res.data || [];
};

export const createCategory = (categoryName) =>
  productApi.post(`/categories`, { category: categoryName });

export const createSubCategory = (subCategoryName) =>
  productApi.post(`/subcategories`, { subcategory: subCategoryName });