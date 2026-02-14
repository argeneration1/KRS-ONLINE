

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { getUsers, getAllInvoices, confirmPayment, rejectPayment } from '../../services/dataService';
import { User, Invoice, PaymentStatus, InvoiceStatus, UserRole } from '../../types';
import { Banknote, Landmark, Users, X, Loader2, CheckCircle, Clock, Eye, AlertCircle } from 'lucide-react';

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount);
};
const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' });
};

// --- MODALS ---
const WithdrawModal: React.FC<{ isOpen: boolean; onClose: () => void; totalBalance: number; }> = ({ isOpen, onClose, totalBalance }) => {
    type Step = 'selectBank' | 'details' | 'processing' | 'success';
    const [step, setStep] = useState<Step>('selectBank');
    const [selectedBank, setSelectedBank] = useState<string | null>(null);

    const banks = ['BRI', 'BNI', 'Mandiri', 'Bank Papua', 'BCA'];

    useEffect(() => {
        if (isOpen) {
            setStep('selectBank');
            setSelectedBank(null);
        }
    }, [isOpen]);
    
    const handleSelectBank = (bank: string) => {
        setSelectedBank(bank);
        setStep('details');
    };

    const handleConfirm = () => {
        setStep('processing');
        setTimeout(() => {
            setStep('success');
        }, 2000); // Simulate API call
    };

    if (!isOpen) return null;

    const renderContent = () => {
        switch (step) {
            case 'selectBank':
                return (
                    <div className="p-6 space-y-3">
                        {banks.map(bank => (
                            <button key={bank} onClick={() => handleSelectBank(bank)} className="w-full text-left p-4 border rounded-lg hover:bg-gray-50 hover:border-primary-300 transition font-medium text-gray-700">
                                {bank}
                            </button>
                        ))}
                    </div>
                );
            case 'details':
                return (
                    <form onSubmit={(e) => { e.preventDefault(); handleConfirm(); }}>
                        <div className="p-6 space-y-4">
                            <div><label className="input-label">Nomor Rekening</label><input type="text" className="input-field" required placeholder="Masukkan nomor rekening" /></div>
                            <div><label className="input-label">Nama Pemilik Rekening</label><input type="text" className="input-field" required placeholder="Masukkan nama pemilik" /></div>
                            <div>
                                <label className="input-label">Jumlah Penarikan</label>
                                <input type="text" className="input-field bg-gray-100" readOnly value={formatCurrency(totalBalance)} />
                            </div>
                        </div>
                        <div className="bg-gray-50 px-6 py-4 flex justify-between items-center rounded-b-lg">
                            <button type="button" onClick={() => setStep('selectBank')} className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 text-sm font-medium">
                                Kembali
                            </button>
                            <button type="submit" className="inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-primary-600 text-base font-medium text-white hover:bg-primary-700">
                                Konfirmasi Penarikan
                            </button>
                        </div>
                    </form>
                );
            case 'processing':
                return (
                    <div className="p-8 text-center min-h-[200px] flex flex-col justify-center">
                        <Loader2 className="h-12 w-12 text-primary-600 animate-spin mx-auto"/>
                        <h4 className="text-lg font-semibold mt-4 text-gray-800">Memproses Penarikan...</h4>
                        <p className="text-sm text-gray-500 mt-1">Mohon tunggu sebentar.</p>
                    </div>
                );
            case 'success':
                 return (
                    <div className="p-8 text-center">
                        <CheckCircle className="h-16 w-16 text-green-500 mx-auto" />
                        <h4 className="text-xl font-bold mt-4 text-gray-800">Penarikan Berhasil</h4>
                        <p className="text-sm text-gray-600 mt-2">Dana akan ditransfer ke rekening Anda dalam 1-2 hari kerja.</p>
                        <button onClick={onClose} className="mt-6 w-full bg-primary-600 text-white py-2 px-4 rounded-lg hover:bg-primary-700">Tutup</button>
                    </div>
                );
        }
    };

     const getTitle = () => {
        switch (step) {
            case 'selectBank': return 'Pilih Bank Tujuan';
            case 'details': return `Tarik Saldo ke ${selectedBank}`;
            case 'processing': return 'Memproses';
            case 'success': return 'Berhasil';
            default: return 'Tarik Saldo';
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center" onClick={onClose}>
            <div className="bg-white rounded-lg shadow-xl w-full max-w-md m-4 transform transition-all" onClick={(e) => e.stopPropagation()}>
                {step !== 'success' && step !== 'processing' && (
                    <div className="flex items-center justify-between p-4 border-b">
                        <h3 className="text-lg font-semibold text-gray-800">{getTitle()}</h3>
                        <button onClick={onClose} className="p-1 rounded-full text-gray-400 hover:bg-gray-100"><X size={20} /></button>
                    </div>
                )}
                {renderContent()}
            </div>
        </div>
    );
};

interface VerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: { student: User; invoice: Invoice } | null;
  onConfirm: (invoiceId: string) => Promise<void>;
  onReject: (invoiceId: string) => Promise<void>;
}

const VerificationModal: React.FC<VerificationModalProps> = ({ isOpen, onClose, item, onConfirm, onReject }) => {
    const [isProcessing, setIsProcessing] = useState(false);
    if (!isOpen || !item) return null;

    const handleConfirm = async () => {
        setIsProcessing(true);
        await onConfirm(item.invoice.id);
        setIsProcessing(false);
        onClose();
    };

    const handleReject = async () => {
        if(window.confirm('Apakah Anda yakin ingin menolak pembayaran ini?')) {
            setIsProcessing(true);
            await onReject(item.invoice.id);
            setIsProcessing(false);
            onClose();
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center" onClick={onClose}>
            <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl m-4" onClick={e => e.stopPropagation()}>
                <div className="flex items-center justify-between p-4 border-b">
                    <h3 className="text-lg font-semibold text-gray-800">Verifikasi Pembayaran</h3>
                    <button onClick={onClose} className="p-1 rounded-full text-gray-400 hover:bg-gray-100"><X size={20} /></button>
                </div>
                <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6 max-h-[80vh] overflow-y-auto">
                    <div>
                        <h4 className="font-semibold text-gray-700">Detail Transaksi</h4>
                        <div className="mt-2 space-y-2 text-sm">
                            <p><strong>Mahasiswa:</strong> {item.student.name}</p>
                            <p><strong>NIM:</strong> {item.student.nim_nidn}</p>
                            <p><strong>Deskripsi:</strong> {item.invoice.description}</p>
                            <p><strong>Jumlah:</strong> <span className="font-bold">{formatCurrency(item.invoice.amount)}</span></p>
                            <p><strong>Tgl. Unggah:</strong> {formatDate(item.invoice.paidDate)}</p>
                        </div>
                    </div>
                    <div>
                        <h4 className="font-semibold text-gray-700">Bukti Pembayaran</h4>
                        {item.invoice.proofOfPaymentUrl ? (
                            <img src={item.invoice.proofOfPaymentUrl} alt="Bukti pembayaran" className="mt-2 rounded-lg border max-h-96 w-full object-contain" />
                        ) : (
                            <p className="mt-2 text-sm text-red-600">Bukti pembayaran tidak ditemukan.</p>
                        )}
                    </div>
                </div>
                 <div className="bg-gray-50 px-6 py-4 flex justify-end space-x-3 rounded-b-lg">
                    <button onClick={handleReject} disabled={isProcessing} className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm font-medium disabled:bg-red-300">
                        {isProcessing ? 'Memproses...' : 'Tolak'}
                    </button>
                    <button onClick={handleConfirm} disabled={isProcessing} className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm font-medium disabled:bg-green-300">
                         {isProcessing ? 'Memproses...' : 'Konfirmasi Pembayaran'}
                    </button>
                </div>
            </div>
        </div>
    );
};


// --- MAIN PAGE ---
const FinancePage: React.FC = () => {
    const [users, setUsers] = useState<User[]>([]);
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'verification' | 'unpaid' | 'paid'>('verification');
    const [isWithdrawModalOpen, setIsWithdrawModalOpen] = useState(false);
    const [isVerificationModalOpen, setIsVerificationModalOpen] = useState(false);
    const [selectedVerificationItem, setSelectedVerificationItem] = useState<{ student: User; invoice: Invoice } | null>(null);


    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const [usersData, invoicesData] = await Promise.all([getUsers(), getAllInvoices()]);
            setUsers(usersData.filter(u => u.role === UserRole.STUDENT));
            setInvoices(invoicesData);
        } catch (error) {
            console.error("Failed to fetch finance data:", error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const financeStats = useMemo(() => {
        const studentMap = new Map(users.map(u => [u.id, u]));
        const totalBalance = invoices.filter(inv => inv.status === InvoiceStatus.PAID).reduce((sum, inv) => sum + inv.amount, 0);
        
        const enrichInvoices = (status: InvoiceStatus) => {
             return invoices
                .filter(inv => inv.status === status)
                .map(invoice => ({ invoice, student: studentMap.get(invoice.studentId) }))
                .filter((item): item is { invoice: Invoice, student: User } => !!item.student);
        }

        const pendingList = enrichInvoices(InvoiceStatus.PENDING);
        const unpaidList = enrichInvoices(InvoiceStatus.UNPAID);
        const paidList = enrichInvoices(InvoiceStatus.PAID);

        return {
            totalBalance,
            pendingCount: pendingList.length,
            unpaidCount: unpaidList.length,
            paidCount: paidList.length,
            pendingList, unpaidList, paidList
        };
    }, [users, invoices]);

    const handleOpenVerificationModal = (item: { student: User; invoice: Invoice }) => {
        setSelectedVerificationItem(item);
        setIsVerificationModalOpen(true);
    };

     const handleConfirm = async (invoiceId: string) => {
        await confirmPayment(invoiceId);
        await fetchData();
    };

    const handleReject = async (invoiceId: string) => {
        await rejectPayment(invoiceId);
        await fetchData();
    };

    if (loading) return <div className="text-center mt-10">Memuat data keuangan...</div>;
    
    const tabs = {
        verification: { label: 'Verifikasi Pembayaran', count: financeStats.pendingCount, data: financeStats.pendingList, amountLabel: 'Jumlah' },
        unpaid: { label: 'Mahasiswa Belum Lunas', count: financeStats.unpaidCount, data: financeStats.unpaidList, amountLabel: 'Total Tagihan' },
        paid: { label: 'Riwayat Pembayaran', count: financeStats.paidCount, data: financeStats.paidList, amountLabel: 'Total Pembayaran' }
    };
    const currentList = tabs[activeTab].data;
    const currentAmountLabel = tabs[activeTab].amountLabel;

    return (
        <div className="space-y-6">
            <style>{`
                .input-label { display: block; font-size: 0.875rem; font-weight: 500; color: #374151; margin-bottom: 0.25rem; }
                .input-field { width: 100%; padding: 0.5rem 0.75rem; border: 1px solid #D1D5DB; border-radius: 0.5rem; background-color: white; color: #1F2937; }
                .table-header { padding: 0.75rem 1rem; text-align: left; font-size: 0.75rem; font-weight: 600; color: #4B5563; text-transform: uppercase; letter-spacing: 0.05em; }
                .table-cell { padding: 1rem 1rem; white-space: nowrap; font-size: 0.875rem; color: #374151; }
                .tab-button { padding: 0.5rem 1rem; font-weight: 500; border-radius: 0.375rem; border: 2px solid transparent; transition: all 0.2s; }
                .tab-button-active { background-color: #DBEAFE; color: #1D4ED8; }
                .tab-button-inactive { color: #4B5563; hover:bg-gray-100; }
            `}</style>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard icon={Banknote} title="Total Saldo Terkumpul" value={formatCurrency(financeStats.totalBalance)} color="green" />
                <StatCard icon={Clock} title="Menunggu Verifikasi" value={`${financeStats.pendingCount} pembayaran`} color="yellow" onClick={() => setActiveTab('verification')} />
                <StatCard icon={AlertCircle} title="Mahasiswa Belum Lunas" value={`${financeStats.unpaidCount} tagihan`} color="red" onClick={() => setActiveTab('unpaid')} />
                 <div className="bg-white p-6 rounded-xl shadow-md flex flex-col justify-center items-center text-center">
                    <h4 className="font-semibold text-gray-800">Tarik Dana</h4>
                    <p className="text-xs text-gray-500 mt-1 mb-3">Pindahkan saldo ke rekening bank terdaftar.</p>
                    <button onClick={() => setIsWithdrawModalOpen(true)} className="inline-flex items-center px-4 py-2 bg-primary-600 text-white text-sm font-semibold rounded-lg hover:bg-primary-700 shadow-sm w-full justify-center">
                       <Landmark className="mr-2 h-4 w-4" /> Tarik Saldo
                    </button>
                </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-md">
                <div className="flex border-b mb-4">
                   {Object.entries(tabs).map(([key, {label, count}]) => (
                        <button key={key} onClick={() => setActiveTab(key as any)} className={`tab-button ${activeTab === key ? 'tab-button-active' : 'tab-button-inactive'}`}>
                           {label} ({count})
                        </button>
                   ))}
                </div>
                 <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="table-header">NIM</th>
                                <th className="table-header">Nama Mahasiswa</th>
                                <th className="table-header">Deskripsi</th>
                                {activeTab === 'verification' && <th className="table-header">Tgl. Upload</th>}
                                <th className="table-header text-right">{currentAmountLabel}</th>
                                {activeTab === 'verification' && <th className="table-header">Aksi</th>}
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {currentList.map(({ student, invoice }) => (
                                <tr key={invoice.id}>
                                    <td className="table-cell">{student.nim_nidn}</td>
                                    <td className="table-cell font-medium">{student.name}</td>
                                    <td className="table-cell">{invoice.description}</td>
                                    {activeTab === 'verification' && <td className="table-cell">{formatDate(invoice.paidDate)}</td>}
                                    <td className="table-cell text-right font-semibold">{formatCurrency(invoice.amount)}</td>
                                    {activeTab === 'verification' && (
                                        <td className="table-cell">
                                            <button onClick={() => handleOpenVerificationModal({ student, invoice })} className="text-primary-600 hover:text-primary-800 flex items-center text-sm">
                                                <Eye size={16} className="mr-1"/> Lihat & Verifikasi
                                            </button>
                                        </td>
                                    )}
                                </tr>
                            ))}
                             {currentList.length === 0 && (
                                <tr><td colSpan={activeTab === 'verification' ? 6 : 4} className="text-center py-8 text-gray-500">Tidak ada data.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
            
            <WithdrawModal isOpen={isWithdrawModalOpen} onClose={() => setIsWithdrawModalOpen(false)} totalBalance={financeStats.totalBalance} />
            <VerificationModal 
                isOpen={isVerificationModalOpen}
                onClose={() => setIsVerificationModalOpen(false)}
                item={selectedVerificationItem}
                onConfirm={handleConfirm}
                onReject={handleReject}
            />
        </div>
    );
};

const StatCard: React.FC<{ icon: React.ElementType, title: string, value: string, color: 'green' | 'blue' | 'red' | 'yellow', onClick?: () => void }> = ({ icon: Icon, title, value, color, onClick }) => {
    const colors = {
        green: 'bg-green-100 text-green-600',
        blue: 'bg-blue-100 text-blue-600',
        red: 'bg-red-100 text-red-600',
        yellow: 'bg-yellow-100 text-yellow-600',
    };
    const isClickable = !!onClick;

    return (
        <div 
            onClick={onClick}
            className={`bg-white p-6 rounded-xl shadow-md flex items-start space-x-4 ${isClickable ? 'cursor-pointer hover:shadow-lg transition-shadow' : ''}`}
        >
            <div className={`p-3 rounded-full ${colors[color]} flex-shrink-0`}><Icon className="h-6 w-6" /></div>
            <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-500 truncate">{title}</p>
                <p className="text-2xl font-bold text-gray-800 break-words">{value}</p>
            </div>
        </div>
    );
};

export default FinancePage;