import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getPurchaseOrderById } from "../../api/purchaseApi";
import { 
  X, Edit, ChevronRight, User, Hash, Mail, Phone, MapPin, Building, 
  Calendar, FileText, Truck, Loader, Warehouse, Package, Box
} from "lucide-react";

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
    OPEN: "bg-blue-100 text-blue-800",
    COMPLETED: "bg-green-100 text-green-800",
    CANCELLED: "bg-red-100 text-red-800",
    PENDING: "bg-yellow-100 text-yellow-800",
    IN_PROGRESS: "bg-purple-100 text-purple-800",
    CLOSED: "bg-gray-100 text-gray-800",
  };

  return (
    <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[statusStr] || "bg-gray-100 text-gray-800"}`}>
      {statusStr.replace(/_/g, " ")}
    </span>
  );
};

export default function PurchaseOrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [po, setPo] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPurchaseOrder = async () => {
      try {
        const response = await getPurchaseOrderById(id);
        setPo(response.data);
      } catch (error) {
        console.error("Error fetching purchase order:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchPurchaseOrder();
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!po) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center p-6 max-w-md bg-white rounded-xl shadow-md">
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Purchase Order Not Found</h2>
          <p className="text-gray-600 mb-4">The purchase order with ID {id} could not be found.</p>
          <button
            onClick={() => navigate("/app/purchase-orders")}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Back to Purchase Orders
          </button>
        </div>
      </div>
    );
  }

  const isEditable = po.status === "Open" || po.status === "Pending";

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-6xl mx-auto">
        {/* Breadcrumb */}
        <nav className="flex mb-6" aria-label="Breadcrumb">
          <ol className="inline-flex items-center space-x-1 md:space-x-2">
            <li className="inline-flex items-center">
              <button
                onClick={() => navigate("/app/purchase-orders")}
                className="inline-flex items-center text-sm font-medium text-gray-600 hover:text-blue-600"
              >
                Purchase Orders
              </button>
            </li>
            <li>
              <div className="flex items-center">
                <ChevronRight className="w-4 h-4 text-gray-400" />
                <span className="ml-1 text-sm font-medium text-gray-500 md:ml-2">
                  {po.poNumber}
                </span>
              </div>
            </li>
          </ol>
        </nav>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          {/* Header */}
          <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center bg-gradient-to-r from-blue-50 to-indigo-50">
            <div className="flex items-center">
              <FileText className="text-blue-600 w-6 h-6 mr-3" />
              <div>
                <h2 className="text-2xl font-bold text-gray-800">
                  Purchase Order #{po.poNumber}
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  {po.supplier?.supplierName || "No supplier specified"}
                </p>
              </div>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={() => isEditable && navigate(`/app/purchase-orders/edit/${id}`)}
                disabled={!isEditable}
                className={`flex items-center px-4 py-2 rounded-md shadow-sm text-sm ${
                  isEditable
                    ? "bg-blue-600 hover:bg-blue-700 text-white"
                    : "bg-gray-300 text-gray-500 cursor-not-allowed"
                }`}
              >
                <Edit className="w-4 h-4 mr-2" />
                Edit PO
              </button>
              <button
                onClick={() => navigate("/app/purchase-orders")}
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
              {/* Order Info Card */}
              <div className="bg-gray-50 p-5 rounded-lg border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-700 mb-4 pb-2 border-b border-gray-200">
                  Order Information
                </h3>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider flex items-center">
                        <FileText className="w-3 h-3 mr-1" /> PO Number
                      </p>
                      <p className="mt-1 text-sm font-medium text-gray-900">
                        {po.poNumber}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </p>
                      <div className="mt-1">
                        <StatusBadge status={po.status} />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider flex items-center">
                        <Calendar className="w-3 h-3 mr-1" /> Order Date
                      </p>
                      <p className="mt-1 text-sm font-medium text-gray-900">
                        {po.orderDate}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Reference
                      </p>
                      <p className="mt-1 text-sm font-medium text-gray-900">
                        {po.orderReference || "-"}
                      </p>
                    </div>
                  </div>

                  {/* Payment Terms Display */}
                  {po.supplier?.paymentTerms && (
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider flex items-center">
                        <FileText className="w-3 h-3 mr-1" /> 
                        Payment Terms
                      </p>
                      <p className="mt-1 text-sm font-medium text-gray-900">
                        {po.supplier.paymentTerms}
                      </p>
                    </div>
                  )}

                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Remarks
                    </p>
                    <p className="mt-1 text-sm text-gray-900">
                      {po.remarks || "-"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Total Value
                    </p>
                    <p className="mt-1 text-xl font-bold text-gray-900">
                      ₹{po.totalValue?.toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>

              {/* Supplier Info Card */}
              <div className="bg-gray-50 p-5 rounded-lg border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-700 mb-4 pb-2 border-b border-gray-200 flex items-center">
                  <Building className="w-5 h-5 mr-2 text-blue-600" />
                  Supplier Information
                </h3>
                <div className="space-y-4">
                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Supplier Name
                    </p>
                    <p className="mt-1 text-sm font-medium text-gray-900">
                      {po.supplier?.supplierName || "-"}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider flex items-center">
                        <Hash className="w-3 h-3 mr-1" /> Supplier ID
                      </p>
                      <p className="mt-1 text-sm font-medium text-gray-900">
                        {po.supplier?.supplierId || "-"}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider flex items-center">
                        <Hash className="w-3 h-3 mr-1" /> GST Number
                      </p>
                      <p className="mt-1 text-sm font-medium text-gray-900">
                        {po.supplier?.gstId || "-"}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider flex items-center">
                        <Mail className="w-3 h-3 mr-1" /> Email
                      </p>
                      <p className="mt-1 text-sm font-medium text-gray-900">
                        {po.supplier?.email || "-"}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider flex items-center">
                        <Phone className="w-3 h-3 mr-1" /> Phone
                      </p>
                      <p className="mt-1 text-sm font-medium text-gray-900">
                        {po.supplier?.contactNo || "-"}
                      </p>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wider flex items-center">
                      <MapPin className="w-3 h-3 mr-1" /> Address
                    </p>
                    <p className="mt-1 text-sm font-medium text-gray-900">
                      {po.supplier?.address ? (
                        <>
                          {po.supplier.address}
                          {po.supplier.city && `, ${po.supplier.city}`}
                          {po.supplier.state && `, ${po.supplier.state}`}
                          {po.supplier.pinCode && ` - ${po.supplier.pinCode}`}
                        </>
                      ) : "-"}
                    </p>
                  </div>
                  
                  {po.supplier?.contactPerson && (
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider flex items-center">
                        <User className="w-3 h-3 mr-1" /> Contact Person
                      </p>
                      <p className="mt-1 text-sm font-medium text-gray-900">
                        {po.supplier.contactPerson}
                      </p>
                    </div>
                  )}

                  {/* Payment Terms in Supplier Card as well */}
                  {po.supplier?.paymentTerms && (
                    <div className="pt-2 border-t border-gray-200">
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider flex items-center">
                        <FileText className="w-3 h-3 mr-1" /> 
                        Payment Terms
                      </p>
                      <p className="mt-1 text-sm font-medium text-blue-700 bg-blue-50 px-2 py-1 rounded">
                        {po.supplier.paymentTerms}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* New Fields Section - Transport & Logistics */}
            {(po.transport || po.loadingPackagingForwarding || po.unloadingStorage) && (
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
                          {po.transport || (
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
                          {po.loadingPackagingForwarding || (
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
                          {po.unloadingStorage || (
                            <span className="text-gray-400 italic">Not specified</span>
                          )}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Line Items Section */}
            <div className="mb-8">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-700 flex items-center">
                  <Package className="w-5 h-5 mr-2 text-blue-600" />
                  Line Items
                </h3>
                <span className="text-sm text-gray-500">
                  {po.items?.length || 0} items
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
                        Ordered Qty
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Received Qty
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        UOM
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Rate
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Total
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        GST %
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Remarks
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {po.items?.map((item, idx) => {
                      const total = (item.orderedQuantity || 0) * (item.costPerUnit || 0);
                      return (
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
                            {item.orderedQuantity}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            <span className={`px-2 py-1 rounded-full text-xs ${
                              item.receivedQuantity > 0 
                                ? 'bg-green-100 text-green-800' 
                                : 'bg-yellow-100 text-yellow-800'
                            }`}>
                              {item.receivedQuantity || 0}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {item.product?.uom || "-"}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            ₹{item.costPerUnit?.toLocaleString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            ₹{total.toLocaleString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {item.gstPercent}%
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {item.remarks || "-"}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Summary Section */}
            <div className="bg-gray-50 p-5 rounded-lg border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-700 mb-4 pb-2 border-b border-gray-200">
                Order Summary
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white p-4 rounded-md shadow-sm border border-gray-200">
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Total Items
                  </p>
                  <p className="mt-1 text-xl font-bold text-gray-900">
                    {po.items?.length || 0}
                  </p>
                </div>
                <div className="bg-white p-4 rounded-md shadow-sm border border-gray-200">
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Ordered Qty
                  </p>
                  <p className="mt-1 text-xl font-bold text-gray-900">
                    {po.items
                      ?.reduce((sum, item) => sum + (item.orderedQuantity || 0), 0)
                      ?.toLocaleString()}
                  </p>
                </div>
                <div className="bg-white p-4 rounded-md shadow-sm border border-gray-200">
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Received Qty
                  </p>
                  <p className="mt-1 text-xl font-bold text-gray-900">
                    {po.items
                      ?.reduce((sum, item) => sum + (item.receivedQuantity || 0), 0)
                      ?.toLocaleString()}
                  </p>
                </div>
                <div className="bg-white p-4 rounded-md shadow-sm border border-gray-200">
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Subtotal
                  </p>
                  <p className="mt-1 text-xl font-bold text-gray-900">
                    ₹
                    {po.items
                      ?.reduce(
                        (sum, item) => sum + item.orderedQuantity * item.costPerUnit,
                        0
                      )
                      ?.toLocaleString()}
                  </p>
                </div>
                <div className="bg-white p-4 rounded-md shadow-sm border border-gray-200 md:col-span-2">
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Total with GST
                  </p>
                  <p className="mt-1 text-2xl font-bold text-green-600">
                    ₹{po.totalValue?.toLocaleString()}
                  </p>
                </div>
                <div className="bg-white p-4 rounded-md shadow-sm border border-gray-200 md:col-span-2">
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </p>
                  <div className="mt-1">
                    <StatusBadge status={po.status} />
                  </div>
                </div>
              </div>
            </div>

            {/* Additional Information */}
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 mt-6">
              <h4 className="text-sm font-medium text-gray-700 mb-3">Additional Information</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Remarks</label>
                  <p className="text-gray-800">{po.remarks || "No remarks available"}</p>
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Created By</label>
                  <p className="text-gray-800">{po.createdBy || "-"}</p>
                </div>
              </div>
              
              {/* Display the new fields in Additional Information if they exist but weren't shown in the dedicated section */}
              {!(po.transport || po.loadingPackagingForwarding || po.unloadingStorage) && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4 pt-4 border-t border-gray-200">
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Transport</label>
                    <p className="text-gray-800">{po.transport || "Not specified"}</p>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Loading/Packaging/Forwarding</label>
                    <p className="text-gray-800">{po.loadingPackagingForwarding || "Not specified"}</p>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Unloading & Storage</label>
                    <p className="text-gray-800">{po.unloadingStorage || "Not specified"}</p>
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