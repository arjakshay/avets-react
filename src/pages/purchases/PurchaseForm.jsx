import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getProducts } from "../../api/productApi";
import { createPurchase, getPurchases } from "../../api/purchaseApi";

export default function PurchaseForm() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [purchase, setPurchase] = useState({
    purchaseDate: new Date().toISOString().split("T")[0],
    poNumber: "",
    salesOrderRef: "",
    remarks: "",
    transportCost: 0,
    includeTransportCost: false,
  });

  useEffect(() => {
    loadNextPONumber();
  }, []);

  const loadNextPONumber = async () => {
    const res = await getPurchases();
    const lastPO = res.data?.slice(-1)[0]?.poNumber || "HP/24-25/00000";
    const [prefix, year, number] = lastPO.split("/");
    const next = ("00000" + (parseInt(number) + 1)).slice(-5);
    const po = `${prefix}/${year}/${next}`;
    setPurchase((prev) => ({ ...prev, poNumber: po }));
  };

  const handleSearch = async (text) => {
    setSearch(text);
    if (text.length < 2) return;
    const res = await getProducts();
    const filtered = res.data.filter((p) =>
      p.productName.toLowerCase().includes(text.toLowerCase())
    );
    setProducts(filtered);
  };

  const addProduct = (prod) => {
    if (selectedProducts.find((p) => p.id === prod.id)) return;
    setSelectedProducts([...selectedProducts, { ...prod, qty: 1 }]);
  };

  const updateQty = (index, qty) => {
    const updated = [...selectedProducts];
    updated[index].qty = parseInt(qty);
    setSelectedProducts(updated);
  };

  const removeProduct = (index) => {
    const updated = [...selectedProducts];
    updated.splice(index, 1);
    setSelectedProducts(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...purchase,
      items: selectedProducts.map((p) => ({ productId: p.id, qty: p.qty })),
    };
    await createPurchase(payload);
    navigate("/app/purchases");
  };

  return (
    <div className="p-8 bg-[#F3FAFF] min-h-screen">
      <div className="max-w-5xl mx-auto bg-white p-8 rounded-xl shadow">
        <h2 className="text-2xl font-semibold mb-6">Create Purchase Order</h2>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="text-sm font-medium">Date</label>
              <input
                type="date"
                value={purchase.purchaseDate}
                onChange={(e) => setPurchase({ ...purchase, purchaseDate: e.target.value })}
                className="w-full border px-4 py-2 rounded"
              />
            </div>
            <div>
              <label className="text-sm font-medium">PO Number</label>
              <input
                value={purchase.poNumber}
                disabled
                className="w-full border px-4 py-2 rounded bg-gray-100"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Sales Order Ref</label>
              <input
                value={purchase.salesOrderRef}
                onChange={(e) => setPurchase({ ...purchase, salesOrderRef: e.target.value })}
                className="w-full border px-4 py-2 rounded"
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-medium">Search Products</label>
            <input
              type="text"
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
              className="mt-1 w-full border px-4 py-2 rounded"
              placeholder="Enter product name"
            />
            {search.length >= 2 && products.length > 0 && (
              <ul className="border rounded mt-2 max-h-48 overflow-y-auto">
                {products.map((p) => (
                  <li
                    key={p.id}
                    className="px-4 py-2 cursor-pointer hover:bg-gray-100"
                    onClick={() => addProduct(p)}
                  >
                    {p.productName}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {selectedProducts.length > 0 && (
            <div className="mt-6">
              <h4 className="text-md font-medium mb-2">Selected Products</h4>
              <table className="min-w-full border text-sm">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="p-2 text-left">Product</th>
                    <th className="p-2 text-left">Qty</th>
                    <th className="p-2"></th>
                  </tr>
                </thead>
                <tbody>
                  {selectedProducts.map((p, index) => (
                    <tr key={p.id}>
                      <td className="p-2">{p.productName}</td>
                      <td className="p-2">
                        <input
                          type="number"
                          value={p.qty}
                          onChange={(e) => updateQty(index, e.target.value)}
                          className="w-24 border px-2 py-1 rounded"
                          min={1}
                        />
                      </td>
                      <td className="p-2">
                        <button
                          type="button"
                          onClick={() => removeProduct(index)}
                          className="text-red-600 hover:underline"
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">Order Remarks (optional)</label>
              <textarea
                rows={3}
                value={purchase.remarks}
                onChange={(e) => setPurchase({ ...purchase, remarks: e.target.value })}
                className="w-full border px-4 py-2 rounded"
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium">Transport Cost</label>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={purchase.includeTransportCost}
                  onChange={(e) => setPurchase({ ...purchase, includeTransportCost: e.target.checked })}
                />
                <input
                  type="number"
                  value={purchase.transportCost}
                  disabled={!purchase.includeTransportCost}
                  onChange={(e) => setPurchase({ ...purchase, transportCost: e.target.value })}
                  className="border px-3 py-1 rounded"
                />
              </div>
            </div>
          </div>

          <div className="text-right">
            <button
              type="submit"
              className="bg-[#2A00FF] hover:bg-blue-700 text-white px-6 py-2 rounded-md shadow"
            >
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
