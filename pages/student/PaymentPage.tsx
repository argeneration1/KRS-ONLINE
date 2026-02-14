
import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { getInvoicesByStudentId } from '../../services/dataService';
import { Invoice, InvoiceStatus } from '../../types';
import { CreditCard, CheckCircle, Clock, FileText, AlertTriangle } from 'lucide-react';
import PaymentModal from '../../components/PaymentModal';

const PaymentPage: React.FC = () => {
    const { user, refetchUser } = useAuth();
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const fetchInvoices = useCallback(async () => {
        if (user) {
            setLoading(true);
            try {
                const data = await getInvoicesByStudentId(user.id);
                setInvoices(data);
            } catch (error) {
                console.error("Failed to fetch invoices:", error);
            } finally {
                setLoading(false);
            }
        }
    }, [user]);

    useEffect(() => {
        fetchInvoices();
    }, [fetchInvoices]);

    const handlePayClick = (invoice: Invoice) => {
        setSelectedInvoice(invoice);
        setIsModalOpen(true);
    };

    const handlePaymentSuccess = () => {
        setIsModalOpen(false);
        fetchInvoices(); // Re-fetch invoices to update the list
        refetchUser(); // Re-fetch user to update payment status globally
    };

    const unpaidInvoices = invoices.filter(inv => inv.status === InvoiceStatus.UNPAID);
    const pendingInvoices = invoices.filter(inv => inv.status === InvoiceStatus.PENDING);
    const paidInvoices = invoices.filter(inv => inv.status === InvoiceStatus.PAID);
    
    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount);
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('id-ID', {
            year: 'numeric', month: 'long', day: 'numeric'
        });
    };

    if (loading) {
        return <div className="text-center mt-10">Memuat data pembayaran...</div>;
    }

    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-2xl font-bold text-gray-800 mb-2">Tagihan Aktif</h2>
                {unpaidInvoices.length > 0 ? (
                    <div className="space-y-4">
                        {unpaidInvoices.map(invoice => (
                            <div key={invoice.id} className="bg-white p-6 rounded-xl shadow-md flex flex-col md:flex-row justify-between items-start md:items-center space-y-4 md:space-y-0">
                                <div className="flex items-center">
                                    <div className="p-3 bg-red-100 rounded-full mr-4">
                                        <AlertTriangle className="h-6 w-6 text-red-600" />
                                    </div>
                                    <div>
                                        <p className="font-semibold text-gray-800">{invoice.description}</p>
                                        <p className="text-sm text-gray-500">Jatuh tempo: {formatDate(invoice.dueDate)}</p>
                                    </div>
                                </div>
                                <div className="flex items-center space-x-6 w-full md:w-auto">
                                    <p className="font-bold text-lg text-gray-800 flex-grow md:flex-grow-0 text-right">{formatCurrency(invoice.amount)}</p>
                                    <button
                                        onClick={() => handlePayClick(invoice)}
                                        className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 shadow-sm"
                                    >
                                        <CreditCard className="mr-2 h-4 w-4" /> Bayar
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="bg-white p-6 rounded-xl shadow-md text-center text-gray-500">
                        Tidak ada tagihan aktif.
                    </div>
                )}
            </div>
            
            {pendingInvoices.length > 0 && (
                 <div>
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">Menunggu Konfirmasi</h2>
                     <div className="space-y-4">
                        {pendingInvoices.map(invoice => (
                            <div key={invoice.id} className="bg-yellow-50 border-l-4 border-yellow-400 p-6 rounded-r-lg flex flex-col md:flex-row justify-between items-start md:items-center">
                                <div className="flex items-center">
                                     <div className="p-3 bg-yellow-100 rounded-full mr-4">
                                        <Clock className="h-6 w-6 text-yellow-600" />
                                    </div>
                                    <div>
                                        <p className="font-semibold text-yellow-800">{invoice.description}</p>
                                        <p className="text-sm text-yellow-700">Bukti diunggah pada: {formatDate(invoice.paidDate!)}</p>
                                    </div>
                                </div>
                                <div className="flex items-center space-x-6 w-full md:w-auto mt-2 md:mt-0">
                                    <p className="font-bold text-lg text-gray-800 flex-grow md:flex-grow-0 text-right">{formatCurrency(invoice.amount)}</p>
                                     <span className="px-3 py-1 text-xs font-semibold rounded-full bg-yellow-200 text-yellow-800">
                                        Dalam Proses
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                 </div>
            )}

            <div>
                <h2 className="text-2xl font-bold text-gray-800 mb-2">Riwayat Pembayaran</h2>
                 <div className="bg-white p-6 rounded-xl shadow-md">
                     {paidInvoices.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                 <thead className="bg-gray-50">
                                    <tr>
                                        <th className="table-header">Deskripsi</th>
                                        <th className="table-header">Tanggal Bayar</th>
                                        <th className="table-header">Jumlah</th>
                                        <th className="table-header">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {paidInvoices.map(invoice => (
                                        <tr key={invoice.id}>
                                            <td className="table-cell font-medium">{invoice.description}</td>
                                            <td className="table-cell">{invoice.paidDate ? formatDate(invoice.paidDate) : '-'}</td>
                                            <td className="table-cell">{formatCurrency(invoice.amount)}</td>
                                            <td className="table-cell">
                                                <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                                                    <CheckCircle className="mr-1 h-3 w-3 mt-0.5"/> Lunas
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                     ) : (
                        <p className="text-center text-gray-500">Belum ada riwayat pembayaran.</p>
                     )}
                </div>
            </div>

            {selectedInvoice && (
                <PaymentModal
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    invoice={selectedInvoice}
                    onPaymentSuccess={handlePaymentSuccess}
                />
            )}
             <style>{`
                .table-header { padding: 0.75rem 1.5rem; text-align: left; font-size: 0.75rem; font-weight: 500; color: #4B5563; text-transform: uppercase; letter-spacing: 0.05em; }
                .table-cell { padding: 1rem 1.5rem; white-space: nowrap; font-size: 0.875rem; color: #374151; }
            `}</style>
        </div>
    );
};

export default PaymentPage;