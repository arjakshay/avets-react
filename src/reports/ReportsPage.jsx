import { useState, useRef, useEffect } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"; 
import LeadTimeReport from "./LeadTimeReport";

export default function ReportsPage() {
  const [activeTab, setActiveTab] = useState("purchase");
  const [underlineStyle, setUnderlineStyle] = useState({});
  const purchaseRef = useRef(null);
  const salesRef = useRef(null);

  useEffect(() => {
    const updateUnderline = () => {
      const activeRef = activeTab === "purchase" ? purchaseRef.current : salesRef.current;
      if (activeRef) {
        setUnderlineStyle({
          width: activeRef.offsetWidth + "px",
          left: activeRef.offsetLeft + "px",
        });
      }
    };
    updateUnderline();
    window.addEventListener("resize", updateUnderline);
    return () => window.removeEventListener("resize", updateUnderline);
  }, [activeTab]);

  return (
    <main className="p-6 w-full h-full">
      <h1 className="text-2xl font-bold mb-6">Reports</h1>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <div className="relative">
          <TabsList className="flex space-x-4 border-b border-gray-200 relative">
            <TabsTrigger
              ref={purchaseRef}
              value="purchase"
              className={`px-4 py-2 font-medium transition-colors duration-200
                ${activeTab === "purchase" ? "text-blue-600" : "text-gray-700 hover:text-blue-500"}
              `}
            >
              Purchase Lead Time
            </TabsTrigger>
            <TabsTrigger
              ref={salesRef}
              value="sales"
              className={`px-4 py-2 font-medium transition-colors duration-200
                ${activeTab === "sales" ? "text-blue-600" : "text-gray-700 hover:text-blue-500"}
              `}
            >
              Sales Lead Time
            </TabsTrigger>

            {/* Sliding underline */}
            <span
              className="absolute bottom-0 h-1 bg-blue-600 transition-all duration-300 rounded-full"
              style={underlineStyle}
            />
          </TabsList>
        </div>

        <TabsContent value="purchase" className="pt-4 animate-fadeIn">
          <LeadTimeReport type="Purchase" />
        </TabsContent>
        <TabsContent value="sales" className="pt-4 animate-fadeIn">
          <LeadTimeReport type="Sales" />
        </TabsContent>
      </Tabs>
    </main>
  );
}
