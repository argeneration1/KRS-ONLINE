
import React, { useState, useEffect, useCallback } from 'react';
// Fix: Changed to a namespace import to address module resolution issues with 'react-router-dom'.
import * as ReactRouterDOM from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { getStudentDetailsForAdvisor, approveKRSByAdvisor, rejectKRSByAdvisor } from '../../services/dataService';
import { Course, KRS, User, KRSStatus } from '../../types';
import { Check, X, MessageSquare, ArrowLeft, AlertCircle } from 'lucide-react';
import RejectionModal from '../../components/RejectionModal';

const ApprovalDetailPage: React.FC = () => {
    const { studentId } = ReactRouterDOM.useParams<{ studentId: string }>();
    const { user } = useAuth();
    const navigate = ReactRouterDOM.useNavigate();

    const [details, setDetails] = useState<{ krs: KRS, student: User, courses: Course[] } | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    // Approval Input State
    const [notes, setNotes] = useState('');
    
    // Modal State
    const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);

    const fetchData = useCallback(async () => {
        if (user && studentId) {
            try {
                setLoading(true);
                const data = await getStudentDetailsForAdvisor(studentId, user.id);
                setDetails(data);
                // Pre-fill notes if available
                if (data.krs.advisorNotes) {
                    setNotes(data.krs.advisorNotes);
                }
            } catch (err: any) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        }
    }, [user, studentId]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleApprove = async () => {
        if (!studentId) return;
        
        setIsSubmitting(true);
        try {
            const finalNotes = notes.trim() || "Disetujui oleh Dosen Wali";
            await approveKRSByAdvisor(studentId, finalNotes);
            navigate('/advisor/approvals');
        } catch (err) {
            setError('Gagal menyetujui KRS');
            setIsSubmitting(false);
        }
    }

    const handleReject = async (reason: string) => {
        if (!studentId) return;
        setIsSubmitting(true);
        try {
            await rejectKRSByAdvisor(studentId, reason);
            setIsRejectModalOpen(false);
            navigate('/advisor/approvals');
        } catch (err) {
            setError('Gagal menolak KRS');
            setIsSubmitting(false);
        }
    }

    if (loading) return <div className="p-8 text-center">Memuat detail KRS...</div>;
    if (error) return (
        <div className="p-6">
             <div className="bg-red-50 p-4 rounded-lg text-red-700 border border-red-200">
                Error: {error}
             </div>
             <button onClick={() => navigate(-1)} className="mt-4 text-primary-600 hover:underline flex items-center">
                 <ArrowLeft size={16} className="mr-1"/> Kembali
             </button>
        </div>
    );
    if (!details) return <div>Data tidak ditemukan.</div>;

    const { student, krs, courses } = details;
    const isActionable = krs.status === KRSStatus.SUBMITTED || krs.status === KRSStatus.REJECTED_ADVISOR;

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <button onClick={() => navigate('/advisor/approvals')} className="text-gray-500 hover:text-gray-700 flex items-center mb-2 text-sm transition-colors">
                        <ArrowLeft size={16} className="mr-1"/> Kembali ke Daftar
                    </button>
                    <h1 className="text-2xl font-bold text-gray-800">Detail Persetujuan KRS</h1>
                    <p className="text-gray-600">Mahasiswa: <span className="font-semibold text-primary-700">{student.name}</span> ({student.nim_nidn})</p>
                </div>
                <div className="text-right">
                    <p className="text-sm text-gray-500">Program Studi</p>
                    <p className="font-medium text-gray-800">{student.studyProgram}</p>
                </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100">
                <div className="flex items-center justify-between mb-4 border-b pb-2">
                    <h3 className="text-lg font-semibold text-gray-800">Mata Kuliah yang Diambil</h3>
                    <span className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-semibold">
                        Total: {krs.totalSks} SKS
                    </span>
                </div>
                
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="table-header">Kode</th>
                                <th className="table-header">Nama Mata Kuliah</th>
                                <th className="table-header text-center">Semester</th>
                                <th className="table-header text-center">SKS</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {courses.map(course => (
                                <tr key={course.id}>
                                    <td className="table-cell text-gray-500">{course.code}</td>
                                    <td className="table-cell font-medium text-gray-900">{course.name}</td>
                                    <td className="table-cell text-center text-gray-500">{course.semester}</td>
                                    <td className="table-cell text-center font-semibold text-gray-800">{course.sks}</td>
                                </tr>
                            ))}
                        </tbody>
                        <tfoot>
                             <tr className="bg-gray-50">
                                <td colSpan={3} className="px-6 py-3 text-right text-sm font-bold text-gray-700">Total SKS Diambil</td>
                                <td className="px-6 py-3 text-center text-sm font-bold text-primary-700">{krs.totalSks}</td>
                            </tr>
                        </tfoot>
                    </table>
                </div>
            </div>

            {isActionable ? (
                <div className="bg-white p-6 rounded-xl shadow-md border-t-4 border-primary-500">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">Tindakan Dosen Wali</h3>
                    
                    <div className="mb-4">
                        <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-2">
                            Catatan / Saran Masukan (Opsional untuk Persetujuan):
                        </label>
                        <textarea
                            id="notes"
                            rows={3}
                            className="shadow-sm focus:ring-primary-500 focus:border-primary-500 block w-full sm:text-sm border-gray-300 rounded-md p-2 border bg-white text-gray-900"
                            placeholder="Tuliskan saran atau catatan untuk mahasiswa..."
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                        />
                         <p className="text-xs text-gray-500 mt-1">
                            Catatan ini akan muncul di dashboard mahasiswa.
                        </p>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-4 pt-2 border-t">
                        <button
                            onClick={handleApprove}
                            disabled={isSubmitting}
                            className="flex-1 inline-flex justify-center items-center px-6 py-3 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 transition-colors"
                        >
                            <Check className="mr-2 h-5 w-5"/> Setujui KRS
                        </button>
                        <button
                             onClick={() => setIsRejectModalOpen(true)}
                            disabled={isSubmitting}
                            className="flex-1 inline-flex justify-center items-center px-6 py-3 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 transition-colors"
                        >
                            <X className="mr-2 h-5 w-5"/> Tolak & Minta Revisi
                        </button>
                    </div>
                </div>
            ) : (
                <div className="bg-gray-50 p-6 rounded-xl border border-gray-200 text-center">
                    <p className="text-gray-500 font-medium">Status KRS saat ini: <span className="text-gray-800 font-bold">{krs.status}</span></p>
                    {krs.advisorNotes && (
                        <div className="mt-4 text-left mx-auto max-w-2xl bg-white p-4 rounded-lg border shadow-sm">
                            <h4 className="text-sm font-bold text-gray-700 flex items-center mb-1">
                                <MessageSquare size={16} className="mr-2 text-primary-500"/>
                                Catatan Anda:
                            </h4>
                            <p className="text-gray-700 text-sm whitespace-pre-wrap">{krs.advisorNotes}</p>
                        </div>
                    )}
                </div>
            )}
            
            <RejectionModal 
                isOpen={isRejectModalOpen}
                onClose={() => setIsRejectModalOpen(false)}
                onConfirm={handleReject}
                isSubmitting={isSubmitting}
                title="Tolak KRS Mahasiswa"
            />

            <style>{`
                .table-header { padding: 0.75rem 1.5rem; text-align: left; font-size: 0.75rem; font-weight: 600; color: #6B7280; text-transform: uppercase; letter-spacing: 0.05em; }
                .table-cell { padding: 1rem 1.5rem; white-space: nowrap; font-size: 0.875rem; color: #374151; }
            `}</style>
        </div>
    );
};

export default ApprovalDetailPage;
