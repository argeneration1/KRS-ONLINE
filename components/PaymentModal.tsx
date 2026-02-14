
import React, { useState, useRef } from 'react';
import { Invoice } from '../types';
import { submitPaymentProof } from '../services/dataService';
import { X, CreditCard, Loader2, CheckCircle, Upload, Building, ArrowLeft } from 'lucide-react';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  invoice: Invoice;
  onPaymentSuccess: () => void;
}

type PaymentStep = 'method' | 'bank' | 'details' | 'processing' | 'success';

const PaymentModal: React.FC<PaymentModalProps> = ({ isOpen, onClose, invoice, onPaymentSuccess }) => {
  const [step, setStep] = useState<PaymentStep>('method');
  const [selectedBank, setSelectedBank] = useState('');
  const [proofImage, setProofImage] = useState<string | null>(null);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const banks = ['BRI', 'BNI', 'Mandiri', 'Bank Papua', 'BCA'];
  const virtualAccount = `8808${invoice.studentId.replace(/\D/g, '').slice(0, 8)}`;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setProofImage(reader.result as string);
        setError('');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmitProof = async () => {
    if (!proofImage) {
      setError('Harap unggah bukti pembayaran.');
      return;
    }
    setStep('processing');
    setError('');
    try {
      await submitPaymentProof(invoice.id, proofImage);
      setStep('success');
    } catch (err: any) {
      setError(err.message || 'Terjadi kesalahan saat mengirim bukti.');
      setStep('details');
    }
  };

  const handleClose = () => {
      if(step === 'success') {
          onPaymentSuccess();
      }
      onClose();
      // Reset state on close
      setTimeout(() => {
        setStep('method');
        setSelectedBank('');
        setProofImage(null);
        setError('');
      }, 300);
  }

  if (!isOpen) return null;
  
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount);
  };
  
  const renderContent = () => {
      switch(step) {
          case 'method':
            return (
                <div className="p-6">
                    <p className="font-medium text-gray-600">{invoice.description}</p>
                    <p className="text-3xl font-bold text-primary-800 mt-1">{formatCurrency(invoice.amount)}</p>
                     <div className="mt-6">
                        <h4 className="font-semibold text-gray-700 mb-3">Pilih Metode Pembayaran</h4>
                        <button onClick={() => setStep('bank')} className="w-full text-left p-4 border rounded-lg hover:bg-gray-50 hover:border-primary-300 transition font-medium text-gray-700 flex items-center">
                            <CreditCard className="h-6 w-6 text-primary-600 mr-4"/> Virtual Account
                        </button>
                    </div>
                </div>
            )
          case 'bank':
            return (
                <div className="p-6">
                    <div className="flex items-center mb-4">
                        <button onClick={() => setStep('method')} className="p-1 rounded-full hover:bg-gray-100 mr-2"><ArrowLeft size={20}/></button>
                        <h4 className="font-semibold text-gray-700">Pilih Bank</h4>
                    </div>
                    <div className="space-y-3">
                       {banks.map(bank => (
                           <button key={bank} onClick={() => { setSelectedBank(bank); setStep('details'); }} className="w-full text-left p-4 border rounded-lg hover:bg-gray-50 hover:border-primary-300 transition font-medium text-gray-700 flex items-center">
                               <Building className="h-5 w-5 text-gray-500 mr-4"/> {bank}
                           </button>
                       ))}
                    </div>
                </div>
            )
          case 'details':
            return (
                 <div className="p-6">
                     <div className="flex items-center mb-4">
                        <button onClick={() => setStep('bank')} className="p-1 rounded-full hover:bg-gray-100 mr-2"><ArrowLeft size={20}/></button>
                        <h4 className="font-semibold text-gray-700">{selectedBank} Virtual Account</h4>
                    </div>
                     <div className="bg-primary-50 p-4 rounded-lg text-center border border-primary-200">
                        <p className="text-sm text-primary-800">Nomor Virtual Account</p>
                        <p className="text-2xl font-bold tracking-widest text-primary-900">{virtualAccount}</p>
                        <p className="text-sm text-primary-800 mt-2">Total Pembayaran</p>
                        <p className="text-lg font-bold text-primary-900">{formatCurrency(invoice.amount)}</p>
                    </div>
                     <div className="mt-6 text-center">
                        <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
                        <button onClick={() => fileInputRef.current?.click()} className="w-full inline-flex justify-center items-center px-4 py-3 border-2 border-dashed border-gray-300 text-gray-500 rounded-lg hover:border-primary-500 hover:text-primary-600">
                            <Upload className="mr-2" size={20}/> Unggah Bukti Pembayaran
                        </button>
                        {proofImage && <img src={proofImage} alt="Preview" className="mt-4 max-h-40 mx-auto rounded-lg"/>}
                        {error && <p className="text-red-600 text-xs mt-2">{error}</p>}
                    </div>
                     <button onClick={handleSubmitProof} disabled={!proofImage} className="mt-6 w-full bg-primary-600 text-white py-3 px-4 rounded-lg hover:bg-primary-700 font-semibold disabled:bg-gray-400">
                        Kirim Bukti Pembayaran
                    </button>
                 </div>
            )
          case 'processing':
              return (
                  <div className="text-center p-8 min-h-[300px] flex flex-col justify-center">
                      <Loader2 className="h-12 w-12 text-primary-600 animate-spin mx-auto"/>
                      <h4 className="text-lg font-semibold mt-4 text-gray-800">Mengirim Bukti...</h4>
                      <p className="text-sm text-gray-500 mt-1">Mohon tunggu sebentar.</p>
                  </div>
              );
          case 'success':
              return (
                   <div className="text-center p-8 min-h-[300px] flex flex-col justify-center">
                      <CheckCircle className="h-16 w-16 text-green-500 mx-auto"/>
                      <h4 className="text-xl font-bold mt-4 text-gray-800">Bukti Terkirim!</h4>
                      <p className="text-sm text-gray-600 mt-2 max-w-xs mx-auto">Pembayaran Anda sedang menunggu konfirmasi dari bagian akademik. Status akan diperbarui setelah diverifikasi.</p>
                       <button onClick={handleClose} className="mt-6 w-full bg-primary-600 text-white py-2 px-4 rounded-lg hover:bg-primary-700">
                           Tutup
                       </button>
                  </div>
              )
      }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center" onClick={handleClose}>
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm m-4 transform transition-all overflow-hidden" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between p-4 border-b">
            <h3 className="text-lg font-semibold text-gray-800">Pembayaran</h3>
            <button onClick={handleClose} className="text-gray-400 hover:text-gray-600 p-1 rounded-full">
              <X size={20} />
            </button>
        </div>
        {renderContent()}
      </div>
    </div>
  );
};

export default PaymentModal;
