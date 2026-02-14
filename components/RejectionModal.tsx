
import React, { useState } from 'react';
import { X, AlertTriangle, Send } from 'lucide-react';

interface RejectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => void;
  isSubmitting: boolean;
  title?: string;
}

const RejectionModal: React.FC<RejectionModalProps> = ({ 
  isOpen, 
  onClose, 
  onConfirm, 
  isSubmitting,
  title = "Tolak Pengajuan KRS"
}) => {
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) {
      setError('Alasan penolakan wajib diisi agar mahasiswa mengerti apa yang perlu diperbaiki.');
      return;
    }
    onConfirm(reason);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center" onClick={onClose}>
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md m-4 transform transition-all" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between p-4 border-b bg-red-50 rounded-t-lg">
          <div className="flex items-center text-red-700">
            <AlertTriangle className="mr-2 h-5 w-5" />
            <h3 className="text-lg font-semibold">{title}</h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-full text-red-400 hover:bg-red-100 transition">
            <X size={20} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="p-6">
            <p className="text-sm text-gray-600 mb-4">
              Tindakan ini akan mengembalikan status KRS mahasiswa menjadi <span className="font-semibold text-red-600">Perlu Revisi</span>. Silakan berikan alasan yang jelas.
            </p>
            
            <div className="space-y-2">
              <label htmlFor="reason" className="block text-sm font-medium text-gray-700">
                Alasan Penolakan / Catatan Revisi <span className="text-red-500">*</span>
              </label>
              <textarea
                id="reason"
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-red-500 focus:border-red-500 text-sm placeholder-gray-400"
                placeholder="Contoh: SKS melebihi batas maksimal IPK, Mata kuliah bentrok, dll..."
                value={reason}
                onChange={(e) => {
                  setReason(e.target.value);
                  setError('');
                }}
              />
              {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
            </div>
          </div>

          <div className="bg-gray-50 px-6 py-4 flex justify-end space-x-3 rounded-b-lg">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 text-sm font-medium transition"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm font-medium shadow-sm disabled:bg-red-300 transition"
            >
              {isSubmitting ? 'Memproses...' : <><Send size={16} className="mr-2" /> Kirim Penolakan</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RejectionModal;
