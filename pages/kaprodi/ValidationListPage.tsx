
// This component is structurally very similar to ApprovalListPage.tsx
// It fetches data for Kaprodi instead of Advisor.

import React, { useState, useEffect } from 'react';
import { getSubmissionsForKaprodi } from '../../services/dataService';
import { KRS, User, KRSStatus } from '../../types';
// Fix: Changed to a namespace import to address module resolution issues with 'react-router-dom'.
import * as ReactRouterDOM from 'react-router-dom';
import { Eye, CheckCircle, XCircle } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

interface Submission {
    krs: KRS;
    student: User;
}

interface ValidationListPageProps {
    view: 'pending' | 'completed';
}

const ValidationListPage: React.FC<ValidationListPageProps> = ({ view }) => {
    const { user } = useAuth();
    const [submissions, setSubmissions] = useState<Submission[]>([]);
    const [filteredSubmissions, setFilteredSubmissions] = useState<Submission[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchSubmissions = async () => {
            if (user) {
                try {
                    setLoading(true);
                    const data = await getSubmissionsForKaprodi(user.studyProgram);
                    setSubmissions(data);

                    if (view === 'pending') {
                        setFilteredSubmissions(data.filter(s => s.krs.status === KRSStatus.APPROVED_ADVISOR));
                    } else { // completed
                        setFilteredSubmissions(data.filter(s => 
                            s.krs.status === KRSStatus.APPROVED_KAPRODI || 
                            s.krs.status === KRSStatus.REJECTED_KAPRODI
                        ));
                    }
                } catch (error) {
                    console.error("Failed to fetch submissions for validation:", error);
                } finally {
                    setLoading(false);
                }
            }
        };

        fetchSubmissions();
    }, [user, view]);

    const getStatusChip = (status: KRSStatus) => {
        switch (status) {
            case KRSStatus.APPROVED_ADVISOR:
                return (
                    <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                        <CheckCircle className="mr-1 h-3 w-3 mt-0.5"/> Disetujui Dosen Wali
                    </span>
                );
            case KRSStatus.REJECTED_KAPRODI:
                 return (
                    <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">
                       <XCircle className="mr-1 h-3 w-3 mt-0.5"/> Ditolak oleh Anda
                    </span>
                );
            case KRSStatus.APPROVED_KAPRODI:
                 return (
                    <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                       <CheckCircle className="mr-1 h-3 w-3 mt-0.5"/> Disetujui oleh Anda
                    </span>
                );
            default:
                return null;
        }
    }

    if (loading) {
        return <div>Memuat daftar validasi...</div>;
    }

    const title = view === 'pending' ? "Validasi KRS" : "Riwayat Validasi";
    const description = view === 'pending' 
        ? "Validasi KRS yang telah disetujui Dosen Wali."
        : "Lihat riwayat KRS yang telah Anda validasi atau tolak.";
    const emptyMessage = view === 'pending'
        ? "Tidak ada pengajuan KRS yang memerlukan validasi saat ini."
        : "Belum ada riwayat validasi KRS.";

    return (
        <div>
            <h1 className="text-3xl font-bold text-primary-800">{title}</h1>
            <p className="mt-2 text-gray-600">{description}</p>
            
            <div className="mt-8 bg-white p-6 rounded-lg shadow-md">
                 {filteredSubmissions.length === 0 ? (
                    <div className="text-center py-10">
                        <p className="text-gray-500">{emptyMessage}</p>
                    </div>
                 ) : (
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="table-header">Nama Mahasiswa</th>
                                <th className="table-header">NIM</th>
                                <th className="table-header">Total SKS</th>
                                <th className="table-header">Status</th>
                                <th className="table-header">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {filteredSubmissions.map(({ krs, student }) => (
                                <tr key={krs.id}>
                                    <td className="table-cell font-medium">{student.name}</td>
                                    <td className="table-cell">{student.nim_nidn}</td>
                                    <td className="table-cell">{krs.totalSks}</td>
                                    <td className="table-cell">{getStatusChip(krs.status)}</td>
                                    <td className="table-cell">
                                        <ReactRouterDOM.Link
                                            to={`/kaprodi/validations/${student.id}`}
                                            className="text-primary-600 hover:text-primary-900 flex items-center"
                                        >
                                            <Eye className="mr-2 h-4 w-4" /> Lihat Detail
                                        </ReactRouterDOM.Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                 )}
            </div>
             <style>{`
                .table-header { padding: 0.75rem 1.5rem; text-align: left; font-size: 0.75rem; font-weight: 500; color: #4B5563; text-transform: uppercase; letter-spacing: 0.05em; }
                .table-cell { padding: 1rem 1.5rem; white-space: nowrap; font-size: 0.875rem; color: #374151; }
            `}</style>
        </div>
    );
};

export default ValidationListPage;
