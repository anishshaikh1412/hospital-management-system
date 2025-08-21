/* eslint-disable react/prop-types */
import { useState } from 'react';
import { toast } from 'react-hot-toast';
import {
  FaArrowLeft,
  FaArrowRight,
  FaBoxes,
  FaBoxOpen,
  FaCheck,
  FaPlus,
  FaShoppingCart,
  FaTimes,
} from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

import BatchForm from '../../../../components/Dashboard/Components/ProductManagement/BatchForm';
import ProductForm from '../../../../components/Dashboard/Components/ProductManagement/ProductForm';
import PurchaseForm from '../../../../components/Dashboard/Components/ProductManagement/PurchaseForm';
import { Button } from '../../../../components/UI/Button';

// A helper component for the summary cards
const SummaryCard = ({ title, data }) => (
  <div className="bg-white/50 border border-blue-100 rounded-xl p-4 animate-fade-in-up">
    <h4 className="font-semibold text-blue-900 mb-3 border-b border-blue-200 pb-2">{title}</h4>
    <div className="space-y-1.5 text-sm text-slate-600">
      {Object.entries(data).map(([key, value]) => (
        <p key={key} className="flex justify-between">
          <span className="font-medium text-slate-500 capitalize">{key.replace(/_/g, ' ')}:</span>
          <span>{value}</span>
        </p>
      ))}
    </div>
  </div>
);

const AddItem = () => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    productId: null,
    batchId: null,
    productDetails: null, 
    batchDetails: null, 
  });
  const navigate = useNavigate();

  const steps = [
    { title: 'Select Product', component: ProductForm, icon: FaBoxOpen },
    { title: 'Add Batch Details', component: BatchForm, icon: FaBoxes },
    { title: 'Create Purchase Record', component: PurchaseForm, icon: FaShoppingCart },
  ];

  const handleNext = (data) => {
    setFormData((prev) => ({ ...prev, ...data }));
    setStep((prev) => Math.min(prev + 1, steps.length));
  };

  const handleBack = () => {
    setStep((prev) => Math.max(prev - 1, 1));
  };

  const handleComplete = (data) => {
    setFormData((prev) => ({ ...prev, ...data }));
    toast.success('New inventory item added successfully!');
    navigate(-1); 
  };

  const handleCancel = () => {
    toast.error('Item addition cancelled.');
    navigate(-1);
  };

  const CurrentStepComponent = steps[step - 1].component;

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="border-2 border-blue-200 w-full max-w-6xl mx-auto bg-white rounded-2xl shadow-2xl shadow-blue-200/50 overflow-hidden ">
        <div className="flex flex-col lg:flex-row h-[90vh]">
          {/* Left Sidebar: Stepper and Summary */}
          <aside className="w-full lg:w-1/3 bg-gradient-to-b from-blue-50 to-indigo-100 p-8">
            <h3 className="text-xl font-bold text-blue-900 mb-8 flex items-center">
              <FaPlus className="mr-3 text-blue-600" />
              Add Inventory
            </h3>

            {/* Stepper */}
            <ol className="relative border-l border-blue-200 ml-4 space-y-8">
              {steps.map((s, index) => {
                const stepNumber = index + 1;
                const isCompleted = step > stepNumber;
                const isActive = step === stepNumber;
                const StepIcon = s.icon;

                return (
                  <li key={s.title} className="ml-8">
                    <span
                      className={`absolute -left-5 flex items-center justify-center w-10 h-10 rounded-full ring-4 ring-white transition-all duration-300 ${
                        isCompleted
                          ? 'bg-green-500'
                          : isActive
                            ? 'bg-blue-600 animate-pulse'
                            : 'bg-slate-300'
                      }`}
                    >
                      {isCompleted ? (
                        <FaCheck className="w-5 h-5 text-white" />
                      ) : (
                        <StepIcon className="w-5 h-5 text-white" />
                      )}
                    </span>
                    <h4
                      className={`font-semibold ${
                        isActive || isCompleted ? 'text-blue-800' : 'text-slate-500'
                      }`}
                    >
                      {s.title}
                    </h4>
                    <p className="text-sm text-slate-500">Step {stepNumber}</p>
                  </li>
                );
              })}
            </ol>

            {/* Summary Section */}
            <div className="mt-12 space-y-6">
              {formData.productDetails && (
                <SummaryCard
                  title="Selected Product"
                  data={{
                    Name: formData.productDetails.name,
                    SKU: formData.productDetails.sku,
                    Type: formData.productDetails.productType,
                    UOM: formData.productDetails.uom,
                  }}
                />
              )}
              {formData.batchDetails && (
                <SummaryCard
                  title="Batch Details"
                  data={{
                    // 'Batch Id': formData.batchDetails._id,
                    Batch: formData.batchDetails.batchNo,
                    'Expiry Date': new Date(formData.batchDetails.expiryDate).toLocaleDateString(),
                    Quantity: formData.batchDetails.qty,
                    UOM: formData.batchDetails.uom,
                    'Store Code': formData.batchDetails.storeCode,
                    'Purchase Rate': formData.batchDetails.purchaseRate,
                    'MRP per UOM': formData.batchDetails.mrpPerUom,
                  }}
                />
              )}
            </div>
          </aside>

          {/* Right Panel: Form Content */}
          <main className="w-full lg:w-2/3 flex flex-col">
            <div className="p-8 flex-grow">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <p className="text-sm font-semibold text-blue-600">
                    STEP {step} OF {steps.length}
                  </p>
                  <h2 className="text-3xl font-bold text-slate-800">{steps[step - 1].title}</h2>
                </div>
                <Button
                  title="Cancel"
                  variant="danger"
                  onClick={handleCancel}
                  icon={<FaTimes />}
                  aria-label="Cancel and return"
                />
              </div>

              <div key={step} className="animate-fade-in">
                <CurrentStepComponent
                  formData={formData}
                  onNext={handleNext}
                  onComplete={handleComplete}
                />
              </div>
            </div>

            <div className="flex justify-between items-center p-6 bg-slate-50 border-t border-slate-200 mt-auto">
              <Button
                title="Back"
                variant="outline"
                onClick={handleBack}
                disabled={step === 1}
                icon={<FaArrowLeft />}
                className="px-6 py-2.5 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              />
              <Button
                title={step === steps.length ? 'Finish & Add Item' : 'Next Step'}
                variant="primary"
                onClick={() => document.getElementById(`step-${step}-form`)?.requestSubmit()}
                icon={step === steps.length ? <FaCheck /> : <FaArrowRight />}
                iconPosition="right"
                className="px-6 py-2.5 font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-md hover:shadow-lg transition-all"
              />
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};

export default AddItem;
