/* eslint-disable react/prop-types */
import React, { useState } from 'react';
import { toast } from 'react-hot-toast';
import {
  FaArrowLeft,
  FaArrowRight,
  FaBoxes,
  FaBoxOpen,
  FaCheck,
  FaCheckCircle,
  FaPlus,
  FaShoppingCart,
  FaTimes,
} from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

import BatchForm from '../../../../components/Dashboard/Components/ProductManagement/BatchForm';
import ProductForm from '../../../../components/Dashboard/Components/ProductManagement/ProductForm';
import PurchaseForm from '../../../../components/Dashboard/Components/ProductManagement/PurchaseForm';
// import TabHeader from '../../../../components/Dashboard/Components/TabHeader';
import { Button } from '../../../../components/UI/Button';

// Enhanced summary card with better visual design
const SummaryCard = ({ title, data, isComplete = false }) => (
  <div
    className={`relative bg-white/70 backdrop-blur-sm border rounded-xl p-5 shadow-lg transition-all duration-300 hover:shadow-xl ${
      isComplete
        ? 'border-green-200 bg-gradient-to-br from-green-50/80 to-emerald-50/80 ring-2 ring-green-100'
        : 'border-blue-200 bg-gradient-to-br from-blue-50/80 to-indigo-50/80'
    }`}
  >
    {isComplete && (
      <div className="absolute -top-2 -right-2">
        <FaCheckCircle className="text-green-500 text-lg bg-white rounded-full p-0.5 shadow-md" />
      </div>
    )}
    <div className="flex items-center mb-4">
      <h4
        className={`font-bold text-sm uppercase tracking-wide ${
          isComplete ? 'text-green-800' : 'text-blue-800'
        }`}
      >
        {title}
      </h4>
      {isComplete && (
        <span className="ml-2 text-xs px-2 py-1 bg-green-100 text-green-700 rounded-full font-medium">
          Complete
        </span>
      )}
    </div>
    <div className="space-y-2.5">
      {Object.entries(data).map(([key, value]) => (
        <div key={key} className="flex justify-between items-center group">
          <span className="font-medium text-slate-600 text-sm capitalize">
            {key.replace(/_/g, ' ')}
          </span>
          <span className="text-slate-800 font-semibold text-sm bg-white/50 px-2 py-1 rounded-md group-hover:bg-white/80 transition-colors">
            {value}
          </span>
        </div>
      ))}
    </div>
  </div>
);

// Enhanced progress indicator
const ProgressBar = ({ currentStep, totalSteps }) => {
  const progress = (currentStep / totalSteps) * 100;

  return (
    <div className="mb-8">
      <div className="flex justify-between text-xs text-blue-600 font-medium mb-2">
        <span>Progress</span>
        <span>
          {currentStep} of {totalSteps}
        </span>
      </div>
      <div className="w-full bg-blue-100 rounded-full h-2 overflow-hidden">
        <div
          className="bg-gradient-to-r from-blue-500 to-indigo-600 h-2 rounded-full transition-all duration-500 ease-out shadow-sm"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
};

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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center p-4 lg:p-6">
      <div className="w-full max-w-7xl mx-auto bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl shadow-blue-900/10 overflow-hidden border border-white/50">
        <div className="flex flex-col xl:flex-row min-h-[85vh]">
          {/* Enhanced Left Sidebar */}
          <aside className="w-full xl:w-2/5 bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 relative overflow-hidden">
            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-10">
              <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.1),transparent)] bg-[length:100px_100px]" />
            </div>

            <div className="relative z-10 p-8 h-full flex flex-col">
              {/* Header */}
              <div className="mb-8">
                <div className="flex items-center mb-4">
                  <div className="bg-white/20 p-3 rounded-xl mr-4 backdrop-blur-sm">
                    <FaPlus className="text-white text-xl" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-white">Add Inventory</h2>
                    <p className="text-blue-100 text-sm">Complete all steps to add new item</p>
                  </div>
                </div>
                <ProgressBar currentStep={step} totalSteps={steps.length} />
              </div>

              {/* Enhanced Stepper */}
              <div className="flex-1">
                <ol className="space-y-6">
                  {steps.map((s, index) => {
                    const stepNumber = index + 1;
                    const isCompleted = step > stepNumber;
                    const isActive = step === stepNumber;
                    const StepIcon = s.icon;

                    return (
                      <li key={s.title} className="relative">
                        <div className="flex items-center group">
                          {/* Step Circle */}
                          <div
                            className={`relative z-10 flex items-center justify-center w-12 h-12 rounded-xl transition-all duration-300 shadow-lg ${
                              isCompleted
                                ? 'bg-gradient-to-br from-green-400 to-emerald-500 scale-105'
                                : isActive
                                  ? 'bg-gradient-to-br from-white to-blue-50 scale-110 ring-4 ring-white/30'
                                  : 'bg-white/20 backdrop-blur-sm'
                            }`}
                          >
                            {isCompleted ? (
                              <FaCheck className="w-5 h-5 text-white" />
                            ) : (
                              <StepIcon
                                className={`w-5 h-5 ${
                                  isActive ? 'text-blue-600' : 'text-white/80'
                                }`}
                              />
                            )}
                          </div>

                          {/* Step Content */}
                          <div className="ml-4 flex-1">
                            <h4
                              className={`font-bold text-base transition-colors ${
                                isActive || isCompleted ? 'text-white' : 'text-blue-200'
                              }`}
                            >
                              {s.title}
                            </h4>
                            <p
                              className={`text-sm ${isActive ? 'text-blue-100' : 'text-blue-300'}`}
                            >
                              {isCompleted ? 'Completed' : isActive ? 'In Progress' : 'Pending'}
                            </p>
                          </div>
                        </div>

                        {/* Connecting Line */}
                        {index < steps.length - 1 && (
                          <div
                            className={`absolute left-6 top-12 w-0.5 h-6 transition-colors ${
                              isCompleted ? 'bg-green-400' : 'bg-white/30'
                            }`}
                          />
                        )}
                      </li>
                    );
                  })}
                </ol>
              </div>

              {/* Enhanced Summary Section */}
              <div className="mt-8 space-y-4">
                <h3 className="text-lg font-bold text-white mb-4 flex items-center">
                  <div className="w-1 h-6 bg-white rounded-full mr-3" />
                  Summary
                </h3>

                {formData.productDetails && (
                  <SummaryCard
                    title="Product Details"
                    data={{
                      Name: formData.productDetails.name,
                      SKU: formData.productDetails.sku,
                      Type: formData.productDetails.productType,
                      UOM: formData.productDetails.uom,
                    }}
                    isComplete={step > 1}
                  />
                )}

                {formData.batchDetails && (
                  <SummaryCard
                    title="Batch Information"
                    data={{
                      Batch: formData.batchDetails.batchNo,
                      'Expiry Date': new Date(
                        formData.batchDetails.expiryDate
                      ).toLocaleDateString(),
                      Quantity: formData.batchDetails.qty,
                      UOM: formData.batchDetails.uom,
                      'Store Code': formData.batchDetails.storeCode,
                      'Purchase Rate': formData.batchDetails.purchaseRate,
                      'MRP per UOM': formData.batchDetails.mrpPerUom,
                    }}
                    isComplete={step > 2}
                  />
                )}
              </div>
            </div>
          </aside>

          {/* Enhanced Right Panel */}
          <main className="w-full xl:w-3/5 flex flex-col bg-gradient-to-br from-slate-50 to-white">
            {/* Enhanced Header */}
            <div className="bg-white/80 backdrop-blur-sm border-b border-slate-200/50 shadow-sm">
              <div className="p-6 lg:p-8">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center">
                    <div className="bg-gradient-to-br from-blue-500 to-indigo-600 p-3 rounded-xl mr-4 shadow-lg">
                      {React.createElement(steps[step - 1].icon, {
                        className: 'text-white text-lg',
                      })}
                    </div>
                    <div>
                      <h1 className="text-2xl font-bold text-slate-800 mb-1">
                        {steps[step - 1].title}
                      </h1>
                      <p className="text-slate-600 text-sm">
                        Step {step} of {steps.length} • Complete inventory item setup
                      </p>
                    </div>
                  </div>

                  <Button
                    title="Cancel"
                    variant="danger"
                    onClick={handleCancel}
                    icon={<FaTimes />}
                    className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg shadow-md hover:shadow-lg transition-all duration-200 font-medium"
                  />
                </div>

                {/* Step Indicator Dots */}
                <div className="flex items-center space-x-2">
                  {steps.map((stepInfo, index) => (
                    <div
                      key={stepInfo.title}
                      className={`h-2 rounded-full transition-all duration-300 ${
                        index + 1 <= step
                          ? 'bg-gradient-to-r from-blue-500 to-indigo-600 w-8'
                          : 'bg-slate-200 w-2'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Form Content Area */}
            <div className="flex-1 p-6 lg:p-8 overflow-auto">
              <div className="max-w-3xl mx-auto">
                <div
                  key={step}
                  className="animate-fade-in bg-white rounded-2xl shadow-lg border border-slate-200/50 p-6 lg:p-8"
                >
                  <CurrentStepComponent
                    formData={formData}
                    onNext={handleNext}
                    onComplete={handleComplete}
                  />
                </div>
              </div>
            </div>

            {/* Enhanced Navigation Footer */}
            <div className="bg-white/90 backdrop-blur-sm border-t border-slate-200/50 p-6 lg:p-8 shadow-lg">
              <div className="max-w-3xl mx-auto flex justify-between items-center">
                <Button
                  title="Previous Step"
                  variant="outline"
                  onClick={handleBack}
                  disabled={step === 1}
                  icon={<FaArrowLeft />}
                  className={`px-6 py-3 rounded-xl font-semibold transition-all duration-200 ${
                    step === 1
                      ? 'opacity-50 cursor-not-allowed bg-slate-100 text-slate-400 border-slate-200'
                      : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-300 hover:border-slate-400 shadow-md hover:shadow-lg'
                  }`}
                />

                <div className="flex items-center space-x-3">
                  {/* Step counter */}
                  <span className="text-sm text-slate-500 font-medium">
                    {step} / {steps.length}
                  </span>

                  <Button
                    title={step === steps.length ? 'Complete & Add Item' : 'Continue'}
                    variant="primary"
                    onClick={() => document.getElementById(`step-${step}-form`)?.requestSubmit()}
                    icon={step === steps.length ? <FaCheck /> : <FaArrowRight />}
                    iconPosition="right"
                    className={`px-8 py-3 rounded-xl font-bold shadow-xl transition-all duration-300 transform hover:scale-105 ${
                      step === steps.length
                        ? 'bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white shadow-green-200'
                        : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-blue-200'
                    }`}
                  />
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>

      {/* Enhanced CSS Animations */}
      <style jsx>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes fade-in-up {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes pulse-glow {
          0%,
          100% {
            box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.4);
          }
          50% {
            box-shadow: 0 0 0 10px rgba(59, 130, 246, 0);
          }
        }

        .animate-fade-in {
          animation: fade-in 0.6s ease-out;
        }

        .animate-fade-in-up {
          animation: fade-in-up 0.8s ease-out;
        }

        .animate-pulse-glow {
          animation: pulse-glow 2s infinite;
        }
      `}</style>
    </div>
  );
};

export default AddItem;
