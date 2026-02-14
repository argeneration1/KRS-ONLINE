
import React, { useState, useEffect } from 'react';
import { Course } from '../types';
import { getCourseExplanation } from '../services/geminiService';
import { X, Sparkles, Loader } from 'lucide-react';

interface SmartAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  course: Course;
}

const SmartAssistantModal: React.FC<SmartAssistantModalProps> = ({ isOpen, onClose, course }) => {
  const [explanation, setExplanation] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && course) {
      const fetchExplanation = async () => {
        setLoading(true);
        setExplanation('');
        const result = await getCourseExplanation(course.name, course.code);
        setExplanation(result);
        setLoading(false);
      };
      fetchExplanation();
    }
  }, [isOpen, course]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-lg m-4 transform transition-all">
        <div className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <Sparkles className="text-primary-500 h-6 w-6 mr-3" />
              <h3 className="text-xl font-semibold text-primary-800">Asisten Cerdas</h3>
            </div>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <X size={24} />
            </button>
          </div>
          <div className="mt-4">
            <p className="text-lg font-medium text-gray-700">{course.name} ({course.code})</p>
            <div className="mt-4 p-4 min-h-[120px] bg-primary-50 rounded-md border border-primary-200">
              {loading ? (
                <div className="flex items-center justify-center h-full">
                  <Loader className="animate-spin text-primary-500" />
                  <p className="ml-2 text-gray-600">Meminta penjelasan dari AI...</p>
                </div>
              ) : (
                <p className="text-gray-800 whitespace-pre-wrap leading-relaxed">{explanation}</p>
              )}
            </div>
             <p className="text-xs text-gray-400 mt-2 text-center">Penjelasan ini dihasilkan oleh AI dan mungkin mengandung ketidakakuratan.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SmartAssistantModal;
