export default function PurchaseOrderPrint({ po }) {
  if (!po) return null;

  const formatCurrency = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const items = po.items || [];

  const subtotal = items.reduce(
    (sum, item) => sum + (item.orderedQuantity || 0) * (item.costPerUnit || 0),
    0
  );
  const gst = subtotal * 0.18;
  const totalAmount = subtotal + gst;

  // Enhanced number to words function with proper formatting
  function numberToWords(num) {
    if (num === 0) return "zero";
    if (!num || isNaN(num)) return "";

    const a = [
      "", "one", "two", "three", "four", "five", "six", "seven",
      "eight", "nine", "ten", "eleven", "twelve", "thirteen",
      "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"
    ];
    const b = [
      "", "", "twenty", "thirty", "forty", "fifty",
      "sixty", "seventy", "eighty", "ninety"
    ];

    function inWords(n) {
      if (n === 0) return "";
      let str = "";
      if (n > 19) {
        str += b[Math.floor(n / 10)];
        if (n % 10 > 0) {
          str += " " + a[n % 10];
        }
      } else {
        str += a[n];
      }
      return str.trim();
    }

    function convertToWords(num) {
      if (num === 0) return "";
      let result = "";

      // Crores
      if (num >= 10000000) {
        const crores = Math.floor(num / 10000000);
        result += convertToWords(crores) + " crore ";
        num %= 10000000;
      }
      
      // Lakhs
      if (num >= 100000) {
        const lakhs = Math.floor(num / 100000);
        result += convertToWords(lakhs) + " lakh ";
        num %= 100000;
      }
      
      // Thousands
      if (num >= 1000) {
        const thousands = Math.floor(num / 1000);
        result += convertToWords(thousands) + " thousand ";
        num %= 1000;
      }
      
      // Hundreds
      if (num >= 100) {
        const hundreds = Math.floor(num / 100);
        result += convertToWords(hundreds) + " hundred ";
        num %= 100;
      }
      
      // Tens and units
      if (num > 0) {
        if (result !== "") result += "and ";
        result += inWords(num);
      }
      
      return result.trim();
    }

    const words = convertToWords(num);
    return words.charAt(0).toUpperCase() + words.slice(1);
  }

  const rupees = Math.floor(totalAmount);
  const totalInWords = `Rupees ${numberToWords(rupees)} only`;

  // Format date properly
  const formatDate = (dateString) => {
    if (!dateString) return "";
    try {
      const date = new Date(dateString);
      return isNaN(date) ? dateString : date.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });
    } catch {
      return dateString;
    }
  };

  // Fallback for missing logos
  const handleImageError = (e, fallbackText) => {
    e.target.style.display = 'none';
    const parent = e.target.parentNode;
    const fallback = document.createElement('div');
    fallback.textContent = fallbackText;
    fallback.style.cssText = 'font-size: 12px; color: #666; text-align: center; padding: 10px;';
    parent.appendChild(fallback);
  };

  return (
    <div
      style={{
        fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
        fontSize: "13px",
        padding: "20px",
        width: "794px", // A4 width in pixels
        minHeight: "1123px", // A4 height in pixels
        backgroundColor: "#fff",
        color: "#333",
        lineHeight: "1.5",
        margin: "0 auto",
        boxShadow: "0 0 10px rgba(0, 0, 0, 0.1)",
        boxSizing: "border-box",
        position: "relative",
      }}
      className="purchase-order"
    >
      {/* Header with Logos and Company Info */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "15px",
          paddingBottom: "15px",
          borderBottom: "2px solid #e0e0e0",
        }}
      >
        <div style={{ width: "25%", textAlign: "left", minHeight: "70px" }}>
          <img 
            src="/kruger-left.png" 
            alt="Kruger Logo" 
            style={{ 
              height: "70px",
              filter: "grayscale(100%) contrast(120%)",
              maxWidth: "100%",
              objectFit: "contain"
            }} 
            onError={(e) => handleImageError(e, "Kruger Logo")}
          />
        </div>
        <div
          style={{
            width: "50%",
            textAlign: "center",
            lineHeight: "1.4",
          }}
        >
          <h2 style={{ 
            fontSize: "20px", 
            fontWeight: "600", 
            margin: "0 0 5px 0",
            color: "#1a3a6c",
            letterSpacing: "0.5px"
          }}>
            AVETS ENGINEERING INDIA PVT. LTD.
          </h2>
          <div style={{ fontSize: "12px", color: "#555" }}>
            (Distributor of Kruger Ventilation Industries (I) Pvt Ltd)
          </div>
          <div style={{ fontSize: "12px", color: "#555" }}>
            Unit No. 33, Om Anand Industrial Estate, Near
          </div>
          <div style={{ fontSize: "12px", color: "#555" }}>
            Audi Thane Service Center, Raghunath Nagar,
          </div>
          <div style={{ fontSize: "12px", color: "#555" }}>
            Thane West-400604
          </div>
        </div>
        <div style={{ width: "25%", textAlign: "right", minHeight: "40px" }}>
          <img 
            src="/avets-right.png" 
            alt="Avets Logo" 
            style={{ 
              height: "40px",
              filter: "grayscale(100%) contrast(120%)",
              maxWidth: "100%",
              objectFit: "contain"
            }} 
            onError={(e) => handleImageError(e, "Avets Logo")}
          />
        </div>
      </div>

      {/* Purchase Order Title in Box */}
      <div
        style={{
          border: "1px solid #1a3a6c",
          padding: "10px",
          marginBottom: "15px",
          fontWeight: "bold",
          fontSize: "16px",
          textAlign: "center",
          width: "100%",
          boxSizing: "border-box",
          backgroundColor: "#f8f9fa",
          color: "#1a3a6c",
          borderRadius: "4px",
        }}
      >
        PURCHASE ORDER
      </div>

      {/* Combined Box for Supplier, Shipping and PO Info */}
      <div
        style={{
          border: "1px solid #ddd",
          padding: "12px",
          marginBottom: "15px",
          display: "flex",
          justifyContent: "space-between",
          gap: "15px",
          fontSize: "12px",
          boxSizing: "border-box",
          borderRadius: "4px",
          backgroundColor: "#fafafa",
        }}
      >
        {/* Supplier Details */}
        <div style={{ 
          flex: 1, 
          borderRight: "1px dashed #ccc", 
          paddingRight: "15px" 
        }}>
          <strong style={{ color: "#1a3a6c" }}>Supplier Details:</strong><br />
          M/S. {po.supplier?.supplierName || "Kruger Powai"}<br />
          {po.supplier?.address || "Powai"}<br />
          Contact: {po.supplier?.contact || "-"}<br />
          Mobile: {po.supplier?.mobile || "-"}
        </div>

        {/* Shipping Address */}
        <div style={{ 
          flex: 1, 
          borderRight: "1px dashed #ccc", 
          paddingRight: "15px" 
        }}>
          <strong style={{ color: "#1a3a6c" }}>Shipping Address:</strong><br />
          M/s. AVETS Engineering India Pvt. Ltd.<br />
          Gala No.14, Bldg.B1, Print world<br />
          Bhatale Village, Vehele, Mankoli Road,<br />
          Mankoli, Bhiwandi, Maharashtra 421302<br />
          Mobile: +91 86570 17590
        </div>

        {/* PO Number, Order Ref, Date */}
        <div style={{ flex: 1 }}>
          <div><strong style={{ color: "#1a3a6c" }}>PO No:</strong> {po.poNumber || "AV/24-25/00007"}</div>
          <div><strong style={{ color: "#1a3a6c" }}>Date:</strong> {formatDate(po.orderDate) || formatDate("2025-08-06")}</div>
          {/* {po.orderReference && (
            <div><strong style={{ color: "#1a3a6c" }}>Order Reference:</strong> {po.orderReference}</div>
          )} */}
          {po.itemDescription && (
            <div style={{ marginTop: "8px" }}>
              <strong style={{ color: "#1a3a6c" }}>Item / Work Description:</strong><br />
              {po.itemDescription}
            </div>
          )}
        </div>
      </div>

      {/* Items Table */}
      <table style={{ 
        width: "100%", 
        borderCollapse: "collapse", 
        marginBottom: "15px",
        fontSize: "12px",
        boxShadow: "0 1px 3px rgba(0,0,0,0.1)"
      }}>
        <thead>
          <tr style={{ backgroundColor: "#fff", color: "#1a3a6c" }}>
            <th style={{...cellStyle, textAlign: "center", padding: "10px", width: "5%"}}>Sr No</th>
            <th style={{...cellStyle, textAlign: "center", padding: "10px", width: "45%"}}>Item / Work Description</th>
            <th style={{...cellStyle, textAlign: "center", padding: "10px", width: "10%"}}>UOM</th>
            <th style={{...cellStyle, textAlign: "center", padding: "10px", width: "10%"}}>Qty</th>
            <th style={{...cellStyle, textAlign: "center", padding: "10px", width: "15%"}}>Unit Rate</th>
            <th style={{...cellStyle, textAlign: "center", padding: "10px", width: "15%"}}>Total</th>
          </tr>
        </thead>
        <tbody>
          {items.length > 0 ? items.map((item, idx) => (
            <tr key={idx} style={{ 
              backgroundColor: idx % 2 === 0 ? "#fff" : "#f9f9f9",
              borderBottom: "1px solid #eee"
            }}>
              <td style={{...cellStyle, textAlign: "center", padding: "10px"}}>{idx + 1}</td>
              <td style={{...cellStyle, padding: "10px"}}>
                {item.product?.productName && <div>Supply of {item.product?.productName}</div>}
                {item.product?.vendorName && <div><strong>Make:</strong> {item.product.vendorName}</div>}
                {item.product?.category && <div><strong>Model:</strong> {item.product.category}</div>}
                {item.product?.subCategory && <div><strong>Sub Category:</strong> {item.product.subCategory}</div>}
                {item.description && <div>{item.description}</div>}
              </td>
              <td style={{...cellStyle, textAlign: "center", padding: "10px"}}>{item.product?.uom || item.uom || "-"}</td>
              <td style={{...cellStyle, textAlign: "center", padding: "10px"}}>{item.orderedQuantity || item.quantity || 0}</td>
              <td style={{...cellStyle, textAlign: "right", padding: "10px"}}>{formatCurrency(item.costPerUnit || item.rate)}</td>
              <td style={{...cellStyle, textAlign: "right", padding: "10px"}}>
                {formatCurrency((item.orderedQuantity || item.quantity || 0) * (item.costPerUnit || item.rate || 0))}
              </td>
            </tr>
          )) : (
            <tr>
              <td style={{...cellStyle, textAlign: "center", padding: "10px"}}>1</td>
              <td style={{...cellStyle, padding: "10px"}}>
                <div>Supply of Fans</div>
                <div><strong>Model:</strong> Centrifugal - DIDW fans</div>
                <div><strong>Sub Category:</strong> RDA</div>
              </td>
              <td style={{...cellStyle, textAlign: "center", padding: "10px"}}>NOS</td>
              <td style={{...cellStyle, textAlign: "center", padding: "10px"}}>300</td>
              <td style={{...cellStyle, textAlign: "right", padding: "10px"}}>{formatCurrency(4578)}</td>
              <td style={{...cellStyle, textAlign: "right", padding: "10px"}}>{formatCurrency(1373400)}</td>
            </tr>
          )}
        </tbody>
      </table>

      {/* NEW: Loading, Unloading and Transport Details Section */}
      <div
        style={{
          border: "1px solid #ddd",
          padding: "12px",
          marginBottom: "15px",
          backgroundColor: "#f8f9fa",
          borderRadius: "4px",
        }}
      >
        <h4 style={{ 
          margin: "0 0 10px 0", 
          color: "#1a3a6c", 
          fontSize: "14px",
          fontWeight: "600",
          borderBottom: "1px solid #ddd",
          paddingBottom: "5px"
        }}>
          Loading, Unloading and Transport Details
        </h4>
        
        <div style={{ display: "flex", gap: "15px", fontSize: "12px" }}>
          {/* Transport */}
          <div style={{ flex: 1 }}>
            <strong style={{ color: "#1a3a6c" }}>Transport:</strong>
            <div style={{ 
              minHeight: "40px", 
              padding: "8px",
              backgroundColor: "#fff",
              border: "1px solid #ccc",
              borderRadius: "3px",
              marginTop: "5px"
            }}>
              {po.transport || "________________________________"}
            </div>
          </div>

          {/* Loading/Packaging/Forwarding */}
          <div style={{ flex: 1 }}>
            <strong style={{ color: "#1a3a6c" }}>Loading/Packaging/Forwarding:</strong>
            <div style={{ 
              minHeight: "40px", 
              padding: "8px",
              backgroundColor: "#fff",
              border: "1px solid #ccc",
              borderRadius: "3px",
              marginTop: "5px"
            }}>
              {po.loadingPackagingForwarding || "________________________________"}
            </div>
          </div>

          {/* Unloading & Storage */}
          <div style={{ flex: 1 }}>
            <strong style={{ color: "#1a3a6c" }}>Unloading & Storage:</strong>
            <div style={{ 
              minHeight: "40px", 
              padding: "8px",
              backgroundColor: "#fff",
              border: "1px solid #ccc",
              borderRadius: "3px",
              marginTop: "5px"
            }}>
              {po.unloadingStorage || "________________________________"}
            </div>
          </div>
        </div>
        
        {/* <div style={{ 
          fontSize: "11px", 
          color: "#666", 
          marginTop: "8px",
          fontStyle: "italic"
        }}>
          *Loading, Unloading and Transport details are to be filled manually*
        </div> */}
      </div>

      {/* Totals in Box */}
      <div
        style={{
          border: "1px solid #ddd",
          padding: "15px",
          fontWeight: "bold",
          fontSize: "13px",
          marginBottom: "15px",
          backgroundColor: "#f8f9fa",
          borderRadius: "4px",
        }}
      >
        <p style={{ display: "flex", justifyContent: "space-between", margin: "8px 0" }}>
          <span>Subtotal:</span>
          <span>{formatCurrency(subtotal)}</span>
        </p>
        <p style={{ display: "flex", justifyContent: "space-between", margin: "8px 0" }}>
          <span>GST @ 18%:</span>
          <span>{formatCurrency(gst)}</span>
        </p>
        <p style={{ 
          display: "flex", 
          justifyContent: "space-between", 
          margin: "8px 0",
          borderTop: "1px solid #ddd",
          paddingTop: "10px",
          fontSize: "14px",
          color: "#1a3a6c"
        }}>
          <span>Grand Total:</span>
          <span>{formatCurrency(totalAmount)}</span>
        </p>
        <p style={{ margin: "8px 0", paddingTop: "10px", borderTop: "1px solid #eee" }}>
          <strong>Total Order Value (in words):</strong> {totalInWords}
        </p>
      </div>

      {/* Static Notes */}
      <div style={{ 
        padding: "12px", 
        backgroundColor: "#fff9e6", 
        borderRadius: "4px",
        marginBottom: "15px",
        border: "1px solid #ffe58f"
      }}>
        <p style={{ margin: "5px 0" }}>
          <strong style={{ color: "#1a3a6c" }}>Note:</strong> Kindly dispatch material in this order only on AVETS Engineering India Pvt. Ltd. documents & not on Kruger documents
        </p>
        <p style={{ margin: "5px 0" }}>
          <strong style={{ color: "#1a3a6c" }}>Payment Terms:</strong> {po.supplier?.paymentTerms || "90 days Credit"}
        </p>
        <p style={{ margin: "5px 0" }}>
          <strong style={{ color: "#1a3a6c" }}>Delivery:</strong> {po.deliveryTerms || "On highest Priority & Urgent Basis"}
        </p>
      </div>

      {/* Supplier GST and PAN below delivery */}
      <div style={{ 
        padding: "10px", 
        backgroundColor: "#f0f7ff", 
        borderRadius: "4px",
        marginBottom: "15px",
        border: "1px solid #cce5ff"
      }}>
        <p style={{ margin: "3px 0" }}>
          <strong style={{ color: "#1a3a6c" }}>GST No:</strong> {"27AASCA8285A1ZD"}
          {<><br /><strong style={{ color: "#1a3a6c" }}>PAN No:</strong> {"AASCA8285A"}</>}
        </p>
      </div>

      {po.testCertificateRequired && (
        <div style={{ 
          padding: "10px", 
          backgroundColor: "#fff2e8", 
          borderRadius: "4px",
          marginBottom: "15px",
          border: "1px solid #ffbb96"
        }}>
          <p style={{ margin: "0", fontWeight: "bold", color: "#fa541c" }}>
            Vendor has to provide Test Certificate
          </p>
        </div>
      )}

      {/* Footer single box with vertical divider */}
      <div
        style={{
          display: "flex",
          border: "1px solid #ddd",
          marginTop: "20px",
          fontSize: "12px",
          borderRadius: "4px",
          overflow: "hidden",
        }}
      >
        {/* Left side */}
        <div
          style={{
            flex: 1,
            padding: "12px",
            boxSizing: "border-box",
            borderRight: "1px solid #ddd",
            backgroundColor: "#f8f9fa",
          }}
        >
          <strong style={{ color: "#1a3a6c" }}>M/s. AVETS Engineering India Pvt. Ltd.</strong>
          <br /><br />
          Contact: {po.company?.contact || "-"}
          <br />
          Mobile: {po.company?.mobile || "-"}
        </div>

        {/* Right side */}
        <div
          style={{
            flex: 1,
            padding: "12px",
            boxSizing: "border-box",
            backgroundColor: "#f8f9fa",
          }}
        >
          <strong style={{ color: "#1a3a6c" }}>M/S. Kruger Ventilation Industries India Pvt. Ltd.</strong>
          <br /><br />
          Contact: {po.krugerContact || "-"}
          <br />
          Mobile: {po.krugerMobile || "-"}
        </div>
      </div>

      {/* Centered box below */}
      <div
        style={{
          border: "1px solid #ddd",
          padding: "10px",
          marginTop: "10px",
          textAlign: "center",
          fontWeight: "bold",
          fontSize: "12px",
          boxSizing: "border-box",
          borderRadius: "4px",
          backgroundColor: "#f8f9fa",
          color: "#666",
        }}
      >
        *This is System Generated PO, hence no Signature required*
      </div>
    </div>
  );
}

const cellStyle = {
  border: "1px solid #ddd",
  padding: "8px",
  textAlign: "left",
  fontSize: "13px",
  fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
  color: "#333",
};