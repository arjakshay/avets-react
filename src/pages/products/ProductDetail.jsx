import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getProductById } from "../../api/productApi";
import { Edit, X, ChevronRight, Package, MapPin, Info, Box } from "lucide-react";

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    getProductById(id)
      .then((res) => setProduct(res.data))
      .catch((err) => console.error("Error fetching product:", err))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <p className="text-lg text-gray-600">Product not found</p>
          <button
            onClick={() => navigate("/app/products")}
            className="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md"
          >
            Back to Products
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-6xl mx-auto">
        {/* Breadcrumb */}
        <nav className="flex mb-6" aria-label="Breadcrumb">
          <ol className="inline-flex items-center space-x-1 md:space-x-2">
            <li className="inline-flex items-center">
              <button
                onClick={() => navigate("/app/products")}
                className="inline-flex items-center text-sm font-medium text-gray-600 hover:text-blue-600"
              >
                Products
              </button>
            </li>
            <li>
              <div className="flex items-center">
                <ChevronRight className="w-4 h-4 text-gray-400" />
                <span className="ml-1 text-sm font-medium text-gray-500 md:ml-2">
                  {product.productName}
                </span>
              </div>
            </li>
          </ol>
        </nav>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          {/* Header */}
          <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
            <div>
              <h2 className="text-2xl font-bold text-gray-800 flex items-center">
                <Package className="w-5 h-5 mr-2 text-blue-600" />
                {product.productName}
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                Product ID: {product.productId}
              </p>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={() => navigate(`/app/products/edit/${id}`)}
                className="flex items-center bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md shadow-sm text-sm"
              >
                <Edit className="w-4 h-4 mr-2" />
                Edit Product
              </button>
              <button
                onClick={() => navigate("/app/products")}
                className="flex items-center text-gray-500 hover:text-gray-700 border border-gray-300 px-4 py-2 rounded-md shadow-sm text-sm bg-white"
              >
                <X className="w-4 h-4 mr-2" />
                Close
              </button>
            </div>
          </div>

          {/* Main Content */}
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Product Info Card */}
              <div className="bg-gray-50 p-5 rounded-lg border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-700 mb-4 pb-2 border-b border-gray-200 flex items-center">
                  <Info className="w-5 h-5 mr-2 text-blue-600" />
                  Product Information
                </h3>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Make
                      </p>
                      <p className="mt-1 text-sm font-medium text-gray-900">
                        {product.make || "-"}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Vendor
                      </p>
                      <p className="mt-1 text-sm font-medium text-gray-900">
                        {product.vendorName || "-"}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Category
                      </p>
                      <p className="mt-1 text-sm font-medium text-gray-900">
                        {product.category || "-"}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Subcategory
                      </p>
                      <p className="mt-1 text-sm font-medium text-gray-900">
                        {product.subCategory || "-"}
                      </p>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Remarks
                    </p>
                    <p className="mt-1 text-sm font-medium text-gray-900">
                      {product.remarks || "-"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Duration (days)
                    </p>
                    <p className="mt-1 text-sm font-medium text-gray-900">
                      {product.durationDays || "-"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Inventory Card */}
              <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
                <div className="flex items-center justify-between mb-5">
                  <h3 className="text-lg font-semibold text-gray-800 flex items-center">
                    <Box className="w-5 h-5 text-blue-600 mr-2" />
                    Inventory Information
                  </h3>
                </div>

                {/* Inventory Summary */}
                <div className="bg-blue-50 p-4 rounded-lg mb-5 border border-blue-100">
                  <div className="grid grid-cols-3 gap-4">
                    <div className="text-center">
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Total Quantity
                      </p>
                      <p className="mt-1 text-lg font-bold text-blue-700">
                        {product.totalQty ?? 0}
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Reserved
                      </p>
                      <p className="mt-1 text-lg font-bold text-orange-600">
                        {product.reservedQty ?? 0}
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                        MSQ
                      </p>
                      <p className="mt-1 text-lg font-bold text-red-600">
                        {product.minimumStockQty ?? 0}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Location Details */}
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-3 flex items-center">
                    <MapPin className="w-4 h-4 mr-2 text-blue-500" />
                    Location Wise Quantity
                  </h4>
                  {product.locationWiseQty?.length > 0 ? (
                    <div className="border border-gray-200 rounded-lg overflow-hidden">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Location
                            </th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Quantity
                            </th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {product.locationWiseQty.map((loc) => (
                            <tr key={loc.id ?? loc.locationName}>
                              <td className="px-4 py-2 whitespace-nowrap text-sm font-medium text-gray-900">
                                {loc.locationName}
                              </td>
                              <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">
                                {loc.qty} units
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="bg-gray-50 p-4 rounded-md text-center text-sm text-gray-500">
                      No location data available
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}