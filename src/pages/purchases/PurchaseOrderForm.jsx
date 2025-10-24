import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  getPurchaseOrderById,
  createPurchaseOrder,
  updatePurchaseOrder,
  getNextPoNumber,
} from "../../api/purchaseApi";
import { searchProducts } from "../../api/productApi";
import { getSuppliers } from "../../api/supplierApi";
import AsyncSelect from "react-select/async";
import Select from "react-select";
import { X, ChevronRight, Plus, Trash2 } from "lucide-react";

export default function PurchaseOrderForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [poNumber, setPoNumber] = useState("");
  const [orderDate, setOrderDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [orderReference, setOrderReference] = useState("");
  const [supplierId, setSupplierId] = useState("");
  const [suppliers, setSuppliers] = useState([]);
  const [items, setItems] = useState([
    { product: null, orderedQuantity: "", costPerUnit: "", gstPercent: 18, remarks: "" },
  ]);
  const [remarks, setRemarks] = useState("");
  
  // New state for logistics fields
  const [transport, setTransport] = useState("");
  const [loadingPackagingForwarding, setLoadingPackagingForwarding] = useState("");
  const [unloadingStorage, setUnloadingStorage] = useState("");

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getSuppliers().then((res) => {
      const formatted = (res.data || []).map((s) => ({
        value: s.id,
        label: s.supplierName,
      }));
      setSuppliers(formatted);
    });
  }, []);

  useEffect(() => {
    if (id) {
      setLoading(true);
      getPurchaseOrderById(id)
        .then((res) => {
          const po = res.data;
          setPoNumber(po.poNumber);
          setOrderDate(po.orderDate);
          setOrderReference(po.orderReference);
          setSupplierId(po.supplier?.id);
          setRemarks(po.remarks);
          
          // Set new logistics fields
          setTransport(po.transport || "");
          setLoadingPackagingForwarding(po.loadingPackagingForwarding || "");
          setUnloadingStorage(po.unloadingStorage || "");
          
          setItems(
            po.items.map((item) => ({
              product: {
                label: `${item.product.productId} - ${item.product.productName}`,
                value: item.product.id,
              },
              orderedQuantity: item.orderedQuantity,
              costPerUnit: item.costPerUnit,
              gstPercent: item.gstPercent,
              remarks: item.remarks,
            }))
          );
        })
        .finally(() => setLoading(false));
    } else {
      getNextPoNumber().then((res) => {
        setPoNumber(res.data);
      });
    }
  }, [id]);

  const handleProductChange = (selectedOption, index) => {
    const updated = [...items];
    updated[index].product = selectedOption;
    setItems(updated);
  };

  const handleItemChange = (index, field, value) => {
    const updated = [...items];
    updated[index][field] = value;
    setItems(updated);
  };

  const handleAddItem = () => {
    setItems([
      ...items,
      { product: null, orderedQuantity: "", costPerUnit: "", gstPercent: 18, remarks: "" },
    ]);
  };

  const handleRemoveItem = (index) => {
    if (items.length > 1) {
      setItems(items.filter((_, i) => i !== index));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        poNumber,
        orderDate,
        orderReference,
        supplierId,
        remarks,
        // Include new logistics fields
        transport,
        loadingPackagingForwarding,
        unloadingStorage,
        items: items.map((item) => ({
          product: { id: item.product?.value },
          orderedQuantity: parseFloat(item.orderedQuantity || 0),
          costPerUnit: parseFloat(item.costPerUnit || 0),
          gstPercent: parseFloat(item.gstPercent || 0),
          remarks: item.remarks,
        })),
      };
      if (isEdit) {
        await updatePurchaseOrder(id, payload);
      } else {
        await createPurchaseOrder(payload);
      }
      navigate("/app/purchase-orders");
    } catch (error) {
      console.error("Error saving purchase order:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadProductOptions = async (inputValue) => {
    const results = await searchProducts(inputValue);
    return results.map((product) => ({
      label: `${product.productId} - ${product.productName}`,
      value: product.id,
    }));
  };

  const calculateItemTotal = (item) => {
    const qty = parseFloat(item.orderedQuantity || 0);
    const rate = parseFloat(item.costPerUnit || 0);
    const gst = parseFloat(item.gstPercent || 0);
    
    if (isNaN(qty) || isNaN(rate) || isNaN(gst)) return 0;
    
    const subtotal = qty * rate;
    const gstAmount = (subtotal * gst) / 100;
    return subtotal + gstAmount;
  };

  const totalAmount = items.reduce((sum, item) => sum + calculateItemTotal(item), 0);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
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
                  {isEdit ? `Edit PO #${poNumber}` : "Create New PO"}
                </span>
              </div>
            </li>
          </ol>
        </nav>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          {/* Header */}
          <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
            <div>
              <h2 className="text-2xl font-bold text-gray-800">
                {isEdit ? `Edit Purchase Order #${poNumber}` : "Create New Purchase Order"}
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                {isEdit ? "Update the purchase order details" : "Fill in the details to create a new purchase order"}
              </p>
            </div>
            <button
              onClick={() => navigate("/app/purchase-orders")}
              className="flex items-center text-gray-500 hover:text-gray-700 border border-gray-300 px-4 py-2 rounded-md shadow-sm text-sm bg-white"
            >
              <X className="w-4 h-4 mr-2" />
              Close
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              {/* Order Info */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">PO Number</label>
                  <input
                    type="text"
                    value={poNumber}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    readOnly
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Order Date</label>
                  <input
                    type="date"
                    value={orderDate}
                    onChange={(e) => setOrderDate(e.target.value)}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {/* New Logistics Fields Section */}
                <div className="space-y-4 pt-4 border-t border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-700">Logistics Information</h3>
                  
                  {/* Transport */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Transport</label>
                    <input
                      type="text"
                      value={transport}
                      onChange={(e) => setTransport(e.target.value)}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Enter transport details"
                    />
                  </div>

                  {/* Loading/Packaging/Forwarding */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Loading/Packaging/Forwarding</label>
                    <textarea
                      value={loadingPackagingForwarding}
                      onChange={(e) => setLoadingPackagingForwarding(e.target.value)}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Enter loading, packaging, and forwarding details"
                      rows="3"
                    />
                  </div>

                  {/* Unloading & Storage */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Unloading & Storage</label>
                    <textarea
                      value={unloadingStorage}
                      onChange={(e) => setUnloadingStorage(e.target.value)}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Enter unloading and storage details"
                      rows="3"
                    />
                  </div>
                </div>
              </div>

              {/* Supplier Info */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Order Reference</label>
                  <input
                    value={orderReference}
                    onChange={(e) => setOrderReference(e.target.value)}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Optional reference number"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Supplier</label>
                  <Select
                    options={suppliers}
                    value={suppliers.find((s) => s.value === supplierId) || null}
                    onChange={(selected) => setSupplierId(selected?.value || "")}
                    className="react-select-container"
                    classNamePrefix="react-select"
                    placeholder="Select supplier..."
                    isClearable
                  />
                </div>

                {/* Remarks Section */}
                <div className="pt-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Remarks</label>
                  <textarea
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    rows={4}
                    placeholder="Additional notes or instructions..."
                  />
                </div>
              </div>
            </div>

            {/* Line Items */}
            <div className="mb-8">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-700">Line Items</h3>
                <span className="text-sm text-gray-500">
                  {items.length} item{items.length !== 1 ? 's' : ''}
                </span>
              </div>

              <div className="space-y-4">
                {/* Column Headers - Desktop Only */}
                <div className="hidden md:grid grid-cols-12 gap-4 px-4 py-2 bg-gray-100 rounded-md text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <div className="col-span-5">Product</div>
                  <div className="text-center">Quantity</div>
                  <div className="text-center">Rate (₹)</div>
                  <div className="text-center">GST %</div>
                  <div className="text-center col-span-2">Total (₹)</div>
                  <div className="text-center">Action</div>
                </div>

                {items.map((item, index) => (
                  <div key={index} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center bg-gray-50 p-4 rounded-md border border-gray-200">
                    <div className="md:col-span-5">
                      <label className="block md:hidden text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Product</label>
                      <AsyncSelect
                        cacheOptions
                        defaultOptions
                        loadOptions={loadProductOptions}
                        value={item.product}
                        onChange={(value) => handleProductChange(value, index)}
                        placeholder="Search product..."
                        className="react-select-container"
                        classNamePrefix="react-select"
                        noOptionsMessage={() => "Type to search products"}
                      />
                    </div>
                    
                    <div>
                      <label className="block md:hidden text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Quantity</label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={item.orderedQuantity}
                        onChange={(e) => handleItemChange(index, "orderedQuantity", e.target.value)}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="0"
                      />
                    </div>
                    
                    <div>
                      <label className="block md:hidden text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Rate (₹)</label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={item.costPerUnit}
                        onChange={(e) => handleItemChange(index, "costPerUnit", e.target.value)}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="0.00"
                      />
                    </div>
                    
                    <div>
                      <label className="block md:hidden text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">GST %</label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        step="0.01"
                        value={item.gstPercent}
                        onChange={(e) => handleItemChange(index, "gstPercent", e.target.value)}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="18"
                      />
                    </div>
                    
                    <div className="md:col-span-2">
                      <label className="block md:hidden text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Total (₹)</label>
                      <div className="font-medium text-gray-900 py-2 text-center md:text-right bg-white p-2 rounded border border-gray-200">
                        ₹{calculateItemTotal(item).toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                      </div>
                    </div>
                    
                    <div className="flex justify-center md:justify-end">
                      <button
                        type="button"
                        onClick={() => handleRemoveItem(index)}
                        disabled={items.length <= 1}
                        className={`flex items-center justify-center p-2 rounded-md ${
                          items.length <= 1 
                            ? "text-gray-400 cursor-not-allowed" 
                            : "text-red-500 hover:text-red-700 hover:bg-red-50"
                        } transition-colors`}
                        title={items.length <= 1 ? "Cannot remove the only item" : "Remove item"}
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={handleAddItem}
                  className="flex items-center text-blue-600 hover:text-blue-800 text-sm font-medium mt-4 p-2 hover:bg-blue-50 rounded-md transition-colors"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add another item
                </button>
              </div>
            </div>

            {/* Footer */}
            <div className="flex flex-col md:flex-row justify-between items-center border-t border-gray-200 pt-6 gap-4">
              <div className="text-lg font-semibold order-2 md:order-1">
                Total PO Amount: <span className="text-green-600">₹{totalAmount.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</span>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="flex items-center justify-center bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-md shadow-sm text-sm font-medium focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 min-w-32 order-1 md:order-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                ) : null}
                {isEdit ? "Update Purchase Order" : "Create Purchase Order"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}