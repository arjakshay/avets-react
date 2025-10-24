import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ChevronLeft, X, Save, Package, MapPin, Box, Info } from "lucide-react";
import {
  getProductById,
  createProduct,
  updateProduct,
  getNextProductId,
  getCategory,
  getSubCategory,
  createCategory,
  createSubCategory,
} from "../../api/productApi";
import { getSuppliers } from "../../api/supplierApi";
import Select from "react-select";
import CreatableSelect from "react-select/creatable";

export default function ProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [suppliers, setSuppliers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);

  const [product, setProduct] = useState({
    productId: "",
    productName: "",
    make: "",
    supplierName: "",
    category: "",
    subCategory: "",
    totalQty: 0,
    remarks: "",
    locationWiseQty: [{ locationName: "", qty: 0 }],
    minimumStockQty: 0,
    uom: "",
  });

  useEffect(() => {
    setLoading(true);

    Promise.all([getCategory(), getSubCategory(), getSuppliers()])
      .then(([catRes, subRes, supRes]) => {
        setCategories(catRes.data);
        setSubcategories(subRes.data);
        setSuppliers(supRes.data);
      })
      .catch((err) => console.error("Failed to load master data", err));

    if (isEdit) {
      getProductById(id)
        .then((res) => {
          const data = res.data;
          setProduct({
            productId: data.productId || "",
            productName: data.productName || "",
            make: data.make || "",
            supplierName: data.vendorName || "",
            category: data.category || "",
            subCategory: data.subCategory || "",
            totalQty: data.totalQty || 0,
            remarks: data.remarks || "",
            locationWiseQty: data.locationWiseQty?.length
              ? data.locationWiseQty
              : [{ locationName: "", qty: 0 }],
            minimumStockQty: data.minimumStockQty || 0,
            uom: data.uom || "",
          });
        })
        .catch((err) => console.error("Failed to load product", err))
        .finally(() => setLoading(false));
    } else {
      getNextProductId()
        .then((res) =>
          setProduct((prev) => ({ ...prev, productId: res.data }))
        )
        .catch((err) => console.error("Failed to fetch next product ID", err))
        .finally(() => setLoading(false));
    }
  }, [id, isEdit]);

  const validate = () => {
    const errs = {};
    if (!product.productName) {
      errs.productName = "Product name is required";
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProduct((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      const dataToSubmit = {
        ...product,
        vendorName: product.supplierName,
        totalQty: product.locationWiseQty.reduce(
          (sum, loc) => sum + (loc.qty || 0),
          0
        ),
      };

      if (isEdit) {
        await updateProduct(id, dataToSubmit);
      } else {
        await createProduct(dataToSubmit);
      }

      navigate("/app/products");
    } catch (err) {
      console.error("Failed to save product:", err);
      alert("Failed to save product.");
    }
  };

  if (loading && !product.productId) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-4xl mx-auto">
        {/* Header with breadcrumb */}
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() => navigate("/app/products")}
            className="flex items-center text-gray-600 hover:text-blue-600"
          >
            <ChevronLeft className="w-5 h-5 mr-1" />
            Back to Products
          </button>
          <h2 className="text-2xl font-bold text-gray-800">
            {isEdit ? "Edit Product" : "Create New Product"}
          </h2>
          <div className="w-24"></div> {/* Spacer for alignment */}
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          {/* Form Header */}
          <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-800 flex items-center">
                  <Package className="w-5 h-5 mr-2 text-blue-600" />
                  {product.productName || "New Product"}
                </h3>
                <p className="text-sm text-gray-500 mt-1">
                  Product ID: {product.productId || "Generating..."}
                </p>
              </div>
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => navigate("/app/products")}
                  className="flex items-center text-gray-500 hover:text-gray-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          {/* Main Form */}
          <form onSubmit={handleSubmit} className="p-6">
            <div className="space-y-6">
              {/* Basic Information Section */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                  <Info className="w-5 h-5 mr-2 text-blue-600" />
                  Basic Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Product ID
                    </label>
                    <input
                      name="productId"
                      value={product.productId}
                      readOnly
                      className="mt-1 w-full px-4 py-2 border border-gray-300 bg-gray-100 text-gray-600 rounded-md cursor-not-allowed"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Product Name *
                    </label>
                    <input
                      name="productName"
                      value={product.productName}
                      onChange={handleChange}
                      className={`w-full px-4 py-2 border ${
                        errors.productName ? "border-red-300" : "border-gray-300"
                      } rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500`}
                      required
                    />
                    {errors.productName && (
                      <p className="mt-1 text-sm text-red-600">{errors.productName}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Make
                    </label>
                    <input
                      name="make"
                      value={product.make}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Supplier
                    </label>
                    <Select
                      options={suppliers.map((s) => ({
                        label: s.supplierName,
                        value: s.supplierName,
                      }))}
                      value={
                        product.supplierName
                          ? { label: product.supplierName, value: product.supplierName }
                          : null
                      }
                      onChange={(selected) =>
                        setProduct((prev) => ({
                          ...prev,
                          supplierName: selected?.value || "",
                        }))
                      }
                      isClearable
                      isSearchable
                      placeholder="Select supplier"
                      className="react-select-container"
                      classNamePrefix="react-select"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Category
                    </label>
                    <CreatableSelect
                      options={categories.map((c) => ({
                        label: c.category,
                        value: c.category,
                      }))}
                      value={
                        product.category
                          ? { label: product.category, value: product.category }
                          : null
                      }
                      onChange={(selected) =>
                        setProduct((prev) => ({
                          ...prev,
                          category: selected?.value || "",
                        }))
                      }
                      onCreateOption={async (inputValue) => {
                        if (categories.some((c) => c.category === inputValue)) return;
                        await createCategory(inputValue);
                        setCategories((prev) => [...prev, { category: inputValue }]);
                        setProduct((prev) => ({ ...prev, category: inputValue }));
                      }}
                      placeholder="Select or type category"
                      className="react-select-container"
                      classNamePrefix="react-select"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Subcategory
                    </label>
                    <CreatableSelect
                      options={subcategories.map((sc) => ({
                        label: sc.subcategory,
                        value: sc.subcategory,
                      }))}
                      value={
                        product.subCategory
                          ? { label: product.subCategory, value: product.subCategory }
                          : null
                      }
                      onChange={(selected) =>
                        setProduct((prev) => ({
                          ...prev,
                          subCategory: selected?.value || "",
                        }))
                      }
                      onCreateOption={async (inputValue) => {
                        if (subcategories.some((sc) => sc.subcategory === inputValue)) return;
                        await createSubCategory(inputValue);
                        setSubcategories((prev) => [
                          ...prev,
                          { subcategory: inputValue },
                        ]);
                        setProduct((prev) => ({ ...prev, subCategory: inputValue }));
                      }}
                      placeholder="Select or type subcategory"
                      className="react-select-container"
                      classNamePrefix="react-select"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Unit of Measurement (UOM)
                    </label>
                    <input
                      name="uom"
                      value={product.uom}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>

              {/* Inventory Information Section */}
              <div className="border-t border-gray-200 pt-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                  <Box className="w-5 h-5 mr-2 text-blue-600" />
                  Inventory Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Total Quantity
                    </label>
                    <input
                      type="number"
                      value={product.locationWiseQty.reduce((sum, l) => sum + l.qty, 0)}
                      readOnly
                      className="w-full px-4 py-2 border border-gray-300 bg-gray-100 text-gray-600 rounded-md cursor-not-allowed"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Minimum Stock Quantity
                    </label>
                    <input
                      type="number"
                      name="minimumStockQty"
                      value={product.minimumStockQty}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                      min={0}
                    />
                  </div>
                </div>

                {/* Location Wise Quantity */}
                <div className="mt-6">
                  <h4 className="text-sm font-medium text-gray-700 mb-3 flex items-center">
                    <MapPin className="w-4 h-4 mr-2 text-blue-500" />
                    Location Wise Quantity
                  </h4>
                  {product.locationWiseQty.map((loc, index) => (
                    <div key={index} className="flex gap-4 mb-3 items-center">
                      <input
                        value={loc.locationName}
                        readOnly
                        className="w-full md:w-1/2 px-4 py-2 border border-gray-300 bg-gray-100 text-gray-600 rounded-md cursor-not-allowed"
                      />
                      <input
                        type="number"
                        value={loc.qty}
                        readOnly
                        className="w-full md:w-1/4 px-4 py-2 border border-gray-300 bg-gray-100 text-gray-600 rounded-md cursor-not-allowed"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Remarks Section */}
              <div className="border-t border-gray-200 pt-6">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Remarks
                </label>
                <textarea
                  name="remarks"
                  value={product.remarks}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                  rows={3}
                />
              </div>
            </div>

            {/* Form Footer */}
            <div className="mt-8 pt-6 border-t border-gray-200 flex justify-end">
              <button
                type="button"
                onClick={() => navigate("/app/products")}
                className="mr-3 inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
              >
                <Save className="w-4 h-4 mr-2" />
                {loading ? "Processing..." : isEdit ? "Update Product" : "Create Product"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}