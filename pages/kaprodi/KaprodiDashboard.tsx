
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { getSubmissionsForKaprodi, getKRSMonitoringStats } from '../../services/dataService';
import { KRS, User } from '../../types';
import * as ReactRouterDOM from 'react-router-dom';
import { FileStack, Clock, CheckCircle, XCircle, Eye } from 'lucide-react';

interface KaprodiSubmission {
    krs: KRS;
    student: User;
    advisor: User;
}

const KaprodiDashboard: React.FC = () => {
    const { user } = useAuth();
    const navigate = ReactRouterDOM.useNavigate();
    const [stats, setStats] = useState({ total: 0, pending: 0, approved: 0, rejected: 0 });
    const [pendingSubmissions, setPendingSubmissions] = useState<KaprodiSubmission[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            if(user) {
                try {
                    const submissions = await getSubmissionsForKaprodi(user.studyProgram);
                    const allStats = await getKRSMonitoringStats();
                    const programStats = allStats.find(s => s.prodiName === user.studyProgram);
                    
                    const totalSubmitted = programStats ? programStats.totalStudents - programStats.notFilled : 0;
                    const pending = programStats ? programStats.pendingKaprodi : 0;
                    const approved = programStats ? programStats.approved : 0;
                    const rejected = submissions.filter(s => s.krs.status === 'Ditolak Kaprodi').length;
                    
                    setStats({ total: totalSubmitted, pending, approved, rejected });
                    setPendingSubmissions(submissions.filter(s => s.krs.status === 'Menunggu Validasi Kaprodi'));
                    
                } catch (error) {
                    console.error("Failed to fetch Kaprodi dashboard data", error);
                } finally {
                    setLoading(false);
                }
            }
        };
        fetchData();
    }, [user]);

    const progress = stats.total > 0 ? ((stats.approved + stats.rejected) / stats.total) * 100 : 0;

    return (
        <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-800">Statistik KRS Semester Ganjil 2025/2026</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Total Diajukan" value={stats.total} color="bg-blue-100 text-blue-600"/>
                <StatCard title="Menunggu" value={stats.pending} color="bg-yellow-100 text-yellow-600" onClick={() => navigate('/kaprodi/validations')} />
                <StatCard title="Disetujui" value={stats.approved} color="bg-green-100 text-green-600" onClick={() => navigate('/kaprodi/validations-history')} />
                <StatCard title="Ditolak/Reset" value={stats.rejected} color="bg-red-100 text-red-600" onClick={() => navigate('/kaprodi/validations-history')} />
            </div>

            <div className="bg-white p-6 rounded-xl shadow-md">
                <h3 className="font-semibold text-gray-800 mb-2">Progress Persetujuan KRS</h3>
                <div className="w-full bg-gray-200 rounded-full h-2.5">
                    <div className="bg-primary-600 h-2.5 rounded-full" style={{ width: `${progress}%` }}></div>
                </div>
                <p className="text-right text-sm text-gray-500 mt-2">{Math.round(progress)}% Selesai</p>
            </div>
            
             <div className="bg-white p-6 rounded-xl shadow-md">
                <h3 className="text-lg font-semibold text-gray-800">KRS Perlu Persetujuan Akhir</h3>
                {loading ? <p>Loading...</p> : pendingSubmissions.length === 0 ? (
                    <p className="text-center text-gray-500 mt-4">Tidak ada KRS yang memerlukan persetujuan.</p>
                ) : (
                <div className="overflow-x-auto mt-4">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="table-header">NIM</th>
                                <th className="table-header">Nama Mahasiswa</th>
                                <th className="table-header">Dosen Wali</th>
                                <th className="table-header">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {pendingSubmissions.map(({ student, advisor }) => (
                                <tr key={student.id}>
                                    <td className="table-cell">{student.nim_nidn}</td>
                                    <td className="table-cell font-medium">{student.name}</td>
                                    <td className="table-cell">{advisor.name}</td>
                                    <td className="table-cell">
                                        <ReactRouterDOM.Link to={`/kaprodi/validations/${student.id}`} className="text-primary-600 hover:text-primary-800 flex items-center text-sm">
                                            <Eye size={16} className="mr-1"/> Lihat Detail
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
                .table-header { padding: 0.75rem 1rem; text-align: left; font-size: 0.75rem; font-weight: 600; color: #4B5563; text-transform: uppercase; letter-spacing: 0.05em; }
                .table-cell { padding: 0.75rem 1rem; white-space: nowrap; font-size: 0.875rem; color: #374151; }
            `}</style>
        </div>
    );
};

const StatCard = ({ title, value, color, onClick }: { title: string, value: number, color: string, onClick?: () => void }) => {
    const isClickable = !!onClick;
    return (
        <div 
            className={`p-4 rounded-lg ${color} ${isClickable ? 'cursor-pointer hover:shadow-lg transition-shadow' : ''}`}
            onClick={onClick}
        >
            <p className="text-sm font-medium opacity-80">{title}</p>
            <p className="text-2xl font-bold">{value}</p>
        </div>
    );
};

export default KaprodiDashboard;
