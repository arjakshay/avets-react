import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getInvoiceById } from "../../api/invoiceApi";
import { X, Edit, ChevronRight, FileText, Calendar, User, Package, CreditCard, Building, DollarSign, Percent, MapPin, Phone, Mail, Hash, Banknote, Clock } from "lucide-react";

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
    GENERATED: "bg-blue-100 text-blue-800",
    PAID: "bg-green-100 text-green-800",
    CANCELLED: "bg-red-100 text-red-800",
    OVERDUE: "bg-orange-100 text-orange-800",
    PENDING: "bg-yellow-100 text-yellow-800",
  };

  return (
    <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[statusStr] || "bg-gray-100 text-gray-800"}`}>
      {statusStr.replace(/_/g, " ")}
    </span>
  );
};

const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
};

export default function InvoiceDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchInvoice = async () => {
      try {
        const response = await getInvoiceById(id);
        setInvoice(response.data);
      } catch (error) {
        console.error("Error fetching invoice:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchInvoice();
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!invoice) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center p-6 max-w-md bg-white rounded-xl shadow-md">
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Invoice Not Found</h2>
          <p className="text-gray-600 mb-4">The invoice with ID {id} could not be found.</p>
          <button
            onClick={() => navigate("/app/invoices")}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Back to Invoices
          </button>
        </div>
      </div>
    );
  }

  const totalAmount = invoice.totalValue || 0;
  const subtotal = invoice.taxableValue || 0;
  const taxAmount = invoice.gstValue || 0;
  const taxPercentage = subtotal > 0 ? (taxAmount / subtotal) * 100 : 0;

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-6xl mx-auto">
        {/* Breadcrumb */}
        <nav className="flex mb-6" aria-label="Breadcrumb">
          <ol className="inline-flex items-center space-x-1 md:space-x-2">
            <li className="inline-flex items-center">
              <button
                onClick={() => navigate("/app/invoices")}
                className="inline-flex items-center text-sm font-medium text-gray-600 hover:text-blue-600"
              >
                Invoices
              </button>
            </li>
            <li>
              <div className="flex items-center">
                <ChevronRight className="w-4 h-4 text-gray-400" />
                <span className="ml-1 text-sm font-medium text-gray-500 md:ml-2">
                  {invoice.invoiceNumber || `Invoice #${id}`}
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
                  {invoice.invoiceNumber ? `Invoice #${invoice.invoiceNumber}` : `Invoice #${id}`}
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  {invoice.customer?.customerName || "No customer specified"}
                </p>
              </div>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={() => navigate("/app/invoices")}
                className="flex items-center text-gray-500 hover:text-gray-700 border border-gray-300 px-4 py-2 rounded-md shadow-sm text-sm bg-white"
              >
                <X className="w-4 h-4 mr-2" />
                Close
              </button>
            </div>
          </div>

          {/* Main Content */}
          <div className="p-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
              {/* Left Column - Invoice & Customer Info */}
              <div className="lg:col-span-2 space-y-8">
                {/* Invoice Info Card */}
                <div className="bg-gray-50 p-5 rounded-lg border border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-700 mb-4 pb-2 border-b border-gray-200 flex items-center">
                    <FileText className="w-5 h-5 mr-2 text-blue-600" />
                    Invoice Information
                  </h3>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs font-medium text-gray-500 uppercase tracking-wider flex items-center">
                          <Calendar className="w-3 h-3 mr-1" /> Invoice Date
                        </p>
                        <p className="mt-1 text-sm font-medium text-gray-900">
                          {invoice.invoiceDate?.split("T")[0] || "-"}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-gray-500 uppercase tracking-wider flex items-center">
                          <FileText className="w-3 h-3 mr-1" /> SO Number
                        </p>
                        <p className="mt-1 text-sm font-medium text-gray-900">
                          {invoice.salesOrderNumber || "-"}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs font-medium text-gray-500 uppercase tracking-wider flex items-center">
                          <Building className="w-3 h-3 mr-1" /> Dispatch Number
                        </p>
                        <p className="mt-1 text-sm font-medium text-gray-900">
                          {invoice.dispatchNumber || "-"}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-gray-500 uppercase tracking-wider flex items-center">
                          <CreditCard className="w-3 h-3 mr-1" /> Status
                        </p>
                        <div className="mt-1">
                          <StatusBadge status={invoice.status} />
                        </div>
                      </div>
                    </div>

                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Order Reference
                      </p>
                      <p className="mt-1 text-sm font-medium text-gray-900">
                        {invoice.orderReference || "-"}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Remarks
                      </p>
                      <p className="mt-1 text-sm font-medium text-gray-900">
                        {invoice.remarks || "-"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Customer Info Card */}
                <div className="bg-gray-50 p-5 rounded-lg border border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-700 mb-4 pb-2 border-b border-gray-200 flex items-center">
                    <User className="w-5 h-5 mr-2 text-blue-600" />
                    Customer Information
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Customer Name
                      </p>
                      <p className="mt-1 text-sm font-medium text-gray-900">
                        {invoice.customer?.customerName || "-"}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs font-medium text-gray-500 uppercase tracking-wider flex items-center">
                          <Hash className="w-3 h-3 mr-1" /> Customer ID
                        </p>
                        <p className="mt-1 text-sm font-medium text-gray-900">
                          {invoice.customer?.customerId || "-"}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-gray-500 uppercase tracking-wider flex items-center">
                          <Hash className="w-3 h-3 mr-1" /> GST Number
                        </p>
                        <p className="mt-1 text-sm font-medium text-gray-900">
                          {invoice.customer?.gstId || "-"}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs font-medium text-gray-500 uppercase tracking-wider flex items-center">
                          <Mail className="w-3 h-3 mr-1" /> Email
                        </p>
                        <p className="mt-1 text-sm font-medium text-gray-900">
                          {invoice.customer?.email || "-"}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-gray-500 uppercase tracking-wider flex items-center">
                          <Phone className="w-3 h-3 mr-1" /> Phone
                        </p>
                        <p className="mt-1 text-sm font-medium text-gray-900">
                          {invoice.customer?.contactNo || "-"}
                        </p>
                      </div>
                    </div>

                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider flex items-center">
                        <MapPin className="w-3 h-3 mr-1" /> Address
                      </p>
                      <p className="mt-1 text-sm font-medium text-gray-900">
                        {invoice.customer?.address ? (
                          <>
                            {invoice.customer.address}
                            {invoice.customer.city && `, ${invoice.customer.city}`}
                            {invoice.customer.state && `, ${invoice.customer.state}`}
                            {invoice.customer.pinCode && ` - ${invoice.customer.pinCode}`}
                          </>
                        ) : "-"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column - Payment Details */}
              <div className="space-y-8">
                {/* Payment Details Card */}
                <div className="bg-gray-50 p-5 rounded-lg border border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-700 mb-4 pb-2 border-b border-gray-200 flex items-center">
                    <CreditCard className="w-5 h-5 mr-2 text-green-600" />
                    Payment Details
                  </h3>
                  <div className="space-y-4">
                    {invoice.customer?.paymentDetails ? (
                      <div className="bg-white p-4 rounded-md border border-gray-200">
                        <p className="text-sm text-gray-800 whitespace-pre-wrap">
                          {invoice.customer.paymentDetails}
                        </p>
                      </div>
                    ) : (
                      <div className="bg-yellow-50 p-4 rounded-md border border-yellow-200 text-center">
                        <CreditCard className="w-8 h-8 text-yellow-500 mx-auto mb-2" />
                        <p className="text-sm text-yellow-700">
                          No payment details available
                        </p>
                        <p className="text-xs text-yellow-600 mt-1">
                          Customer payment terms not specified
                        </p>
                      </div>
                    )}
                    
                    {/* Payment Status */}
                    <div className="bg-blue-50 p-3 rounded-md border border-blue-100">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="text-sm font-medium text-blue-800">Payment Status</h4>
                        <StatusBadge status={invoice.status} />
                      </div>
                      <div className="text-xs text-blue-700 space-y-1">
                        <div className="flex justify-between">
                          <span>Invoice Amount:</span>
                          <span className="font-medium">{formatCurrency(totalAmount)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Due Date:</span>
                          <span className="font-medium">
                            {invoice.invoiceDate ? 
                              new Date(new Date(invoice.invoiceDate).setDate(new Date(invoice.invoiceDate).getDate() + 30)).toLocaleDateString() 
                              : '-'
                            }
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Customer Summary Card */}
                <div className="bg-gray-50 p-5 rounded-lg border border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-700 mb-4 pb-2 border-b border-gray-200">
                    Customer Summary
                  </h3>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Status</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        invoice.customer?.status === 1 ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                      }`}>
                        {invoice.customer?.status === 1 ? "Active" : "Inactive"}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">GST Registered</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        invoice.customer?.gstId ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"
                      }`}>
                        {invoice.customer?.gstId ? "Yes" : "No"}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Contact Person</span>
                      <span className="text-sm font-medium text-gray-900">
                        {invoice.customer?.contactPerson ? "Yes" : "No"}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Location</span>
                      <span className="text-sm font-medium text-gray-900">
                        {invoice.customer?.location || "-"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Items Section */}
            <div className="mb-8">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-700 flex items-center">
                  <Package className="w-5 h-5 mr-2 text-blue-600" />
                  Invoice Items
                </h3>
                <span className="text-sm text-gray-500">
                  {invoice.items?.length || 0} items
                </span>
              </div>

              <div className="overflow-x-auto rounded-lg border border-gray-200">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Product
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Product Code
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Make
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Quantity
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Unit Price
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        GST %
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Total Price
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {invoice.items?.map((item, idx) => (
                      <tr key={idx} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <div className="text-sm font-medium text-gray-900">
                            {item.product?.productName || "-"}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {item.product?.productId || "-"}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {item.product?.make || "-"}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {item.quantity || 0}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {formatCurrency(item.unitPrice || 0)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {item.gstPercent || 0}%
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {formatCurrency(item.totalPrice || 0)}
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
                Invoice Summary
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white p-4 rounded-md shadow-sm border border-gray-200">
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Total Items
                  </p>
                  <p className="mt-1 text-xl font-bold text-gray-900">
                    {invoice.items?.length || 0}
                  </p>
                </div>
                <div className="bg-white p-4 rounded-md shadow-sm border border-gray-200">
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Taxable Value
                  </p>
                  <p className="mt-1 text-xl font-bold text-gray-900">
                    {formatCurrency(subtotal)}
                  </p>
                </div>
                <div className="bg-white p-4 rounded-md shadow-sm border border-gray-200">
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wider flex items-center">
                    <Percent className="w-3 h-3 mr-1" /> GST ({taxPercentage.toFixed(2)}%)
                  </p>
                  <p className="mt-1 text-xl font-bold text-gray-900">
                    {formatCurrency(taxAmount)}
                  </p>
                </div>
                <div className="bg-white p-4 rounded-md shadow-sm border border-gray-200">
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Total Amount
                  </p>
                  <p className="mt-1 text-xl font-bold text-gray-900">
                    {formatCurrency(totalAmount)}
                  </p>
                </div>
              </div>
            </div>

            {/* Additional Information */}
            <div className="bg-gray-50 p-5 rounded-lg border border-gray-200 mt-6">
              <h3 className="text-lg font-semibold text-gray-700 mb-4 pb-2 border-b border-gray-200">
                Additional Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Created By
                  </p>
                  <p className="mt-1 text-sm font-medium text-gray-900">
                    {invoice.createdBy || "-"}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Created At
                  </p>
                  <p className="mt-1 text-sm font-medium text-gray-900">
                    {invoice.createdAt ? new Date(invoice.createdAt).toLocaleDateString() : "-"}
                  </p>
                </div>
                {invoice.updatedBy && (
                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Last Updated By
                    </p>
                    <p className="mt-1 text-sm font-medium text-gray-900">
                      {invoice.updatedBy}
                    </p>
                  </div>
                )}
                {invoice.updatedAt && (
                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Last Updated At
                    </p>
                    <p className="mt-1 text-sm font-medium text-gray-900">
                      {new Date(invoice.updatedAt).toLocaleDateString()}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}