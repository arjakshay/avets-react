import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getDispatchById } from "../../api/dispatchApi";
import { 
  X, 
  Edit, 
  ChevronRight, 
  Truck, 
  Calendar, 
  User, 
  FileText, 
  MapPin, 
  Package, 
  Box, 
  Navigation,
  Loader,
  Warehouse
} from "lucide-react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

const StatusBadge = ({ status }) => {
  if (!status) {
    return (
      <span className="px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
        Unknown
      </span>
    );
  }

  const statusStr = String(status).toUpperCase();
  const statusColors = {
    PENDING: "bg-yellow-100 text-yellow-800",
    COMPLETED: "bg-green-100 text-green-800",
    CANCELLED: "bg-red-100 text-red-800",
    IN_PROGRESS: "bg-blue-100 text-blue-800",
    SHIPPED: "bg-purple-100 text-purple-800",
    DELIVERED: "bg-green-100 text-green-800",
    OPEN: "bg-yellow-100 text-yellow-800",
    CONFIRMED: "bg-green-100 text-green-800",
  };

  return (
    <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[statusStr] || "bg-gray-100 text-gray-800"}`}>
      {statusStr.replace(/_/g, " ")}
    </span>
  );
};

const ShippingAddressDisplay = ({ shippingAddress, customer }) => {
  if (!shippingAddress) {
    return (
      <div className="mt-2">
        <p className="text-xs text-gray-500 mb-1">Shipping Address:</p>
        <p className="text-sm text-gray-600 italic">Not specified</p>
      </div>
    );
  }

  return (
    <div className="mt-2">
      <p className="text-xs text-gray-500 mb-1">Shipping Address:</p>
      <div className="text-sm text-gray-800 space-y-1">
        {shippingAddress.address && <p>{shippingAddress.address}</p>}
        <div className="flex flex-wrap gap-2">
          {shippingAddress.city && <span>{shippingAddress.city}</span>}
          {shippingAddress.state && <span>{shippingAddress.state}</span>}
          {shippingAddress.pincode && <span>{shippingAddress.pincode}</span>}
        </div>
        {shippingAddress.contactNo && (
          <p className="text-gray-600">Contact: {shippingAddress.contactNo}</p>
        )}
      </div>
    </div>
  );
};

export default function DispatchDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [dispatch, setDispatch] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDispatch = async () => {
      try {
        const response = await getDispatchById(id);
        setDispatch(response.data);
      } catch (error) {
        console.error("Error fetching dispatch:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchDispatch();
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!dispatch) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center p-6 max-w-md bg-white rounded-xl shadow-md">
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Dispatch Not Found</h2>
          <p className="text-gray-600 mb-4">The dispatch with ID {id} could not be found.</p>
          <button
            onClick={() => navigate("/app/dispatches")}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Back to Dispatches
          </button>
        </div>
      </div>
    );
  }

  const isEditable = dispatch.status === "OPEN" || dispatch.status === "PENDING";

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-6xl mx-auto">
        {/* Breadcrumb */}
        <nav className="flex mb-6" aria-label="Breadcrumb">
          <ol className="inline-flex items-center space-x-1 md:space-x-2">
            <li className="inline-flex items-center">
              <button
                onClick={() => navigate("/app/dispatches")}
                className="inline-flex items-center text-sm font-medium text-gray-600 hover:text-blue-600"
              >
                Dispatches
              </button>
            </li>
            <li>
              <div className="flex items-center">
                <ChevronRight className="w-4 h-4 text-gray-400" />
                <span className="ml-1 text-sm font-medium text-gray-500 md:ml-2">
                  {dispatch.dispatchNumber || `Dispatch #${id}`}
                </span>
              </div>
            </li>
          </ol>
        </nav>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          {/* Header */}
          <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center bg-gradient-to-r from-blue-50 to-indigo-50">
            <div className="flex items-center">
              <Truck className="text-blue-600 w-6 h-6 mr-3" />
              <div>
                <h2 className="text-2xl font-bold text-gray-800">
                  {dispatch.dispatchNumber ? `Dispatch #${dispatch.dispatchNumber}` : `Dispatch #${id}`}
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  {dispatch.customer?.customerName || "No customer specified"}
                </p>
              </div>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={() => isEditable && navigate(`/app/dispatches/edit/${id}`)}
                disabled={!isEditable}
                className={`flex items-center px-4 py-2 rounded-md shadow-sm text-sm ${
                  isEditable
                    ? "bg-blue-600 hover:bg-blue-700 text-white"
                    : "bg-gray-300 text-gray-500 cursor-not-allowed"
                }`}
              >
                <Edit className="w-4 h-4 mr-2" />
                Edit Dispatch
              </button>
              <button
                onClick={() => navigate("/app/dispatches")}
                className="flex items-center text-gray-500 hover:text-gray-700 border border-gray-300 px-4 py-2 rounded-md shadow-sm text-sm bg-white"
              >
                <X className="w-4 h-4 mr-2" />
                Close
              </button>
            </div>
          </div>

          {/* Main Content */}
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
              {/* Dispatch Info Card */}
              <div className="bg-gray-50 p-5 rounded-lg border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-700 mb-4 pb-2 border-b border-gray-200">
                  Dispatch Information
                </h3>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider flex items-center">
                        <Calendar className="w-3 h-3 mr-1" /> Dispatch Date
                      </p>
                      <p className="mt-1 text-sm font-medium text-gray-900">
                        {dispatch.dispatchDate?.split("T")[0] || "-"}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider flex items-center">
                        <FileText className="w-3 h-3 mr-1" /> SO Number
                      </p>
                      <p className="mt-1 text-sm font-medium text-gray-900">
                        {dispatch.salesOrder?.soNumber || "-"}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider flex items-center">
                        <User className="w-3 h-3 mr-1" /> Customer
                      </p>
                      <p className="mt-1 text-sm font-medium text-gray-900">
                        {dispatch.customer?.customerName || "-"}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider flex items-center">
                        <MapPin className="w-3 h-3 mr-1" /> Destination
                      </p>
                      <p className="mt-1 text-sm font-medium text-gray-900">
                        {dispatch.destination || "-"}
                      </p>
                      <ShippingAddressDisplay 
                        shippingAddress={dispatch.shippingAddress} 
                        customer={dispatch.customer}
                      />
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </p>
                    <div className="mt-1">
                      <StatusBadge status={dispatch.status} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Shipping Info Card */}
              <div className="bg-gray-50 p-5 rounded-lg border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-700 mb-3 ">
                  Shipping Information
                </h3>
                <div className="space-y-4">
                  {/* <div>
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Carrier
                    </p>
                    <p className="mt-1 text-sm font-medium text-gray-900">
                      {dispatch.carrier || "-"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Tracking Number
                    </p>
                    <p className="mt-1 text-sm font-medium text-gray-900">
                      {dispatch.trackingNumber || "-"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Estimated Delivery
                    </p>
                    <p className="mt-1 text-sm font-medium text-gray-900">
                      {dispatch.estimatedDeliveryDate?.split("T")[0] || "-"}
                    </p>
                  </div> */}

                  {/* Shipping Address Summary */}
                  {dispatch.shippingAddress && (
                    <div className="pt-4 border-t border-gray-200">
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider flex items-center">
                        <Navigation className="w-3 h-3 mr-1" /> Shipping To
                      </p>
                      <div className="mt-2 text-sm text-gray-700">
                        {dispatch.shippingAddress.address && (
                          <p className="font-medium">{dispatch.shippingAddress.address}</p>
                        )}
                        <div className="flex flex-wrap gap-1 mt-1">
                          {dispatch.shippingAddress.city && (
                            <span className="text-gray-600">{dispatch.shippingAddress.city}</span>
                          )}
                          {dispatch.shippingAddress.state && (
                            <span className="text-gray-600">{dispatch.shippingAddress.state}</span>
                          )}
                          {dispatch.shippingAddress.pincode && (
                            <span className="text-gray-600">{dispatch.shippingAddress.pincode}</span>
                          )}
                        </div>
                        {dispatch.shippingAddress.contactNo && (
                          <p className="text-gray-600 mt-1">📞 {dispatch.shippingAddress.contactNo}</p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* New Fields Section - Transport & Logistics */}
            {(dispatch.transport || dispatch.loadingPackagingForwarding || dispatch.unloadingStorage) && (
              <div className="mb-8">
                <div className="bg-gray-50 p-5 rounded-lg border border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-700 mb-4 pb-2 border-b border-gray-200 flex items-center">
                    <Truck className="w-5 h-5 mr-2 text-blue-600" />
                    Transport & Logistics Details
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Transport */}
                    <div className="space-y-3">
                      <div className="flex items-center text-sm font-medium text-gray-700">
                        <Truck className="w-4 h-4 mr-2 text-green-600" />
                        Transport
                      </div>
                      <div className="bg-white p-3 rounded-md border border-gray-200 min-h-[80px]">
                        <p className="text-sm text-gray-800">
                          {dispatch.transport || (
                            <span className="text-gray-400 italic">Not specified</span>
                          )}
                        </p>
                      </div>
                    </div>

                    {/* Loading/Packaging/Forwarding */}
                    <div className="space-y-3">
                      <div className="flex items-center text-sm font-medium text-gray-700">
                        <Loader className="w-4 h-4 mr-2 text-orange-600" />
                        Loading/Packaging/Forwarding
                      </div>
                      <div className="bg-white p-3 rounded-md border border-gray-200 min-h-[80px]">
                        <p className="text-sm text-gray-800">
                          {dispatch.loadingPackagingForwarding || (
                            <span className="text-gray-400 italic">Not specified</span>
                          )}
                        </p>
                      </div>
                    </div>

                    {/* Unloading & Storage */}
                    <div className="space-y-3">
                      <div className="flex items-center text-sm font-medium text-gray-700">
                        <Warehouse className="w-4 h-4 mr-2 text-purple-600" />
                        Unloading & Storage
                      </div>
                      <div className="bg-white p-3 rounded-md border border-gray-200 min-h-[80px]">
                        <p className="text-sm text-gray-800">
                          {dispatch.unloadingStorage || (
                            <span className="text-gray-400 italic">Not specified</span>
                          )}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Items Section */}
            <div className="mb-8">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-700 flex items-center">
                  <Package className="w-5 h-5 mr-2 text-blue-600" />
                  Dispatched Items
                </h3>
                <span className="text-sm text-gray-500">
                  {dispatch.items?.length || 0} items
                </span>
              </div>

              <div className="overflow-x-auto rounded-lg border">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Product
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Location
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Quantity
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Remaining Qty
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {dispatch.items?.map((item, idx) => (
                      <tr key={idx} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <Box className="text-gray-400 w-4 h-4 mr-2" />
                            <span className="text-sm font-medium text-gray-900">
                              {item.product?.productName || "-"}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {item.locationName || "-"}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {item.quantity}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            ((item.salesOrderItem?.orderedQuantity ?? 0) - (item.salesOrderItem?.shippedQuantity ?? 0)) > 0 
                              ? 'bg-yellow-100 text-yellow-800' 
                              : 'bg-green-100 text-green-800'
                          }`}>
                            {(item.salesOrderItem?.orderedQuantity ?? 0) - (item.salesOrderItem?.shippedQuantity ?? 0)}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Summary Section */}
            <div className="bg-gray-50 p-5 rounded-lg border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-700 mb-4 pb-2 border-b border-gray-200">
                Dispatch Summary
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white p-4 rounded-md shadow-sm border border-gray-200">
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Total Items
                  </p>
                  <p className="mt-1 text-xl font-bold text-gray-900">
                    {dispatch.items?.length || 0}
                  </p>
                </div>
                <div className="bg-white p-4 rounded-md shadow-sm border border-gray-200">
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Total Quantity
                  </p>
                  <p className="mt-1 text-xl font-bold text-gray-900">
                    {dispatch.items?.reduce((sum, item) => sum + (item.quantity || 0), 0)}
                  </p>
                </div>
                <div className="bg-white p-4 rounded-md shadow-sm border border-gray-200">
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </p>
                  <div className="mt-1">
                    <StatusBadge status={dispatch.status} />
                  </div>
                </div>
              </div>
            </div>

            {/* Additional Information */}
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 mt-6">
              <h4 className="text-sm font-medium text-gray-700 mb-3">Additional Information</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Notes</label>
                  <p className="text-gray-800">{dispatch.notes || "No notes available"}</p>
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Created By</label>
                  <p className="text-gray-800">{dispatch.createdBy || "-"}</p>
                </div>
              </div>
              
              {/* Display the new fields in Additional Information if they exist but weren't shown in the dedicated section */}
              {!(dispatch.transport || dispatch.loadingPackagingForwarding || dispatch.unloadingStorage) && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4 pt-4 border-t border-gray-200">
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Transport</label>
                    <p className="text-gray-800">{dispatch.transport || "Not specified"}</p>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Loading/Packaging/Forwarding</label>
                    <p className="text-gray-800">{dispatch.loadingPackagingForwarding || "Not specified"}</p>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Unloading & Storage</label>
                    <p className="text-gray-800">{dispatch.unloadingStorage || "Not specified"}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}