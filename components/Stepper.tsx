import React from 'react';
import { Check } from 'lucide-react';

interface StepperProps {
  steps: string[];
  activeStep: number;
}

const Stepper: React.FC<StepperProps> = ({ steps, activeStep }) => {
  return (
    <div className="flex items-center w-full">
      {steps.map((label, index) => {
        const isCompleted = activeStep > index;
        const isActive = activeStep === index;

        return (
          <React.Fragment key={label}>
            <div className="flex flex-col items-center">
              <div
                className={`flex items-center justify-center w-8 h-8 rounded-full transition-all duration-300 ${
                  isCompleted ? 'bg-primary-600 text-white' : isActive ? 'bg-primary-200 text-primary-700 ring-4 ring-primary-100' : 'bg-gray-200 text-gray-500'
                }`}
              >
                {isCompleted ? <Check size={16} /> : <span>{index + 1}</span>}
              </div>
              <p className={`mt-2 text-xs text-center ${isActive || isCompleted ? 'font-semibold text-gray-700' : 'text-gray-500'}`}>{label}</p>
            </div>
            {index < steps.length - 1 && (
              <div className={`flex-auto border-t-2 transition-all duration-300 mx-4 ${isCompleted ? 'border-primary-600' : 'border-gray-200'}`}></div>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};

export default Stepper;
