import { useEffect, useState } from "react";
import { 
  FaMoneyBillWave, 
  FaSave, 
  FaSpinner, 
  FaChevronDown, 
  FaChevronUp,
  FaExclamationCircle 
} from "react-icons/fa";
import { toast } from "react-hot-toast";
import { BASE_URL } from "../../../../../config";

const FeeManagement = () => {
  const [fees, setFees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    fetchFees();
  }, []);

  const fetchFees = async () => {
    setLoading(true);
    setErrors({});
    try {
      const res = await fetch(`${BASE_URL}/admin/fees`, {
        method: "GET",
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to fetch fees");
      
      const sortedFees = (data.fees || []).sort((a, b) => 
        a.visitType.localeCompare(b.visitType)
      );
      
      setFees(sortedFees);
    } catch (err) {
      toast.error(err.message || "Failed to load fees");
    } finally {
      setLoading(false);
    }
  };

  const handleAmountChange = (index, value) => {
    const updatedFees = [...fees];
    const numericValue = value === "" ? "" : parseFloat(value);
    
    const newErrors = { ...errors };
    if (numericValue !== "" && (isNaN(numericValue) || numericValue < 0)) {
      newErrors[index] = "Invalid amount";
    } else {
      delete newErrors[index];
    }

    updatedFees[index].amount = numericValue;
    setFees(updatedFees);
    setErrors(newErrors);
  };

  const handleSave = async () => {
    if (Object.keys(errors).length > 0) {
      toast.error("Please correct invalid entries");
      return;
    }

    setSaving(true);
    try {
      const promises = fees.map(fee =>
        fetch(`${BASE_URL}/admin/fees`, {
          method: "PUT",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            visitType: fee.visitType,
            amount: fee.amount,
          }),
        }).then(res => res.json())
      );

      const results = await Promise.all(promises);
      const failedUpdates = results.filter(result => !result.success);
      
      if (failedUpdates.length > 0) {
        throw new Error(`${failedUpdates.length} fee(s) failed to update`);
      }
      
      toast.success("Fees updated successfully!");
      fetchFees();
    } catch (err) {
      toast.error(err.message || "Failed to save changes");
    } finally {
      setSaving(false);
    }
  };

  const toggleExpand = () => {
    setIsExpanded(!isExpanded);
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
      <div 
        className="p-6 border-b border-gray-100 flex items-center justify-between cursor-pointer hover:bg-gray-50 transition-colors"
        onClick={toggleExpand}
      >
        <div className="flex items-center space-x-4">
          <FaMoneyBillWave className="text-blue-500 w-6 h-6" />
          <div>
            <h2 className="text-xl font-bold text-gray-800">
              Fee Management
            </h2>
            <p className="text-sm text-gray-500">
              Configure fees for different visit types
            </p>
          </div>
        </div>
        <div className="text-gray-500">
          {isExpanded ? <FaChevronUp /> : <FaChevronDown />}
        </div>
      </div>
      
      {isExpanded && (
        <div 
          className="p-6 bg-gray-50 border-t border-gray-200 
          transition-all duration-300 ease-in-out"
        >
          {loading ? (
            <div className="flex items-center justify-center space-x-3 text-gray-500 py-8">
              <FaSpinner className="animate-spin" />
              <span>Loading fee configurations...</span>
            </div>
          ) : fees.length === 0 ? (
            <div className="text-center text-gray-500 py-8">
              No fee configurations found
            </div>
          ) : (
            <div className="space-y-4">
              {fees.map((fee, index) => (
                <div
                  key={fee.visitType}
                  className={`bg-white border rounded-lg p-4 transition-colors
                    ${errors[index] 
                      ? "border-red-300 bg-red-50 hover:bg-red-100" 
                      : "border-gray-200 hover:bg-gray-50"}`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <p className="text-sm text-gray-500">Visit Type</p>
                      <p className="text-lg font-medium text-gray-700">
                        {fee.visitType}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <label className="text-sm text-gray-500">Amount (₹)</label>
                      <div className="relative">
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={fee.amount}
                          onChange={(e) => handleAmountChange(index, e.target.value)}
                          className={`w-28 px-3 py-2 border rounded-lg 
                            ${errors[index] 
                              ? "border-red-500 focus:ring-red-300 focus:border-red-500 bg-red-50" 
                              : "border-gray-300 focus:ring-blue-300 focus:border-blue-500"} 
                            focus:ring-2 outline-none`}
                          placeholder="0.00"
                        />
                        {errors[index] && (
                          <div className="absolute right-2 top-1/2 transform -translate-y-1/2">
                            <FaExclamationCircle className="text-red-500" />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              
              <div className="flex justify-between items-center mt-6">
                <p className="text-sm text-gray-500">
                  Total Fee Types: {fees.length}
                </p>
                <button
                  className={`px-5 py-2 rounded-lg flex items-center space-x-2 text-white 
                    ${Object.keys(errors).length > 0 || saving
                      ? "bg-blue-400 cursor-not-allowed" 
                      : "bg-blue-600 hover:bg-blue-700"} 
                    transition-colors`}
                  onClick={handleSave}
                  disabled={Object.keys(errors).length > 0 || saving}
                >
                  {saving ? (
                    <FaSpinner className="animate-spin" />
                  ) : (
                    <FaSave />
                  )}
                  <span>{saving ? "Saving..." : "Save Changes"}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default FeeManagement;