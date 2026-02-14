import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { getAdviseesByAdvisorId, getSubmissionsForAdvisor } from '../../services/dataService';
import { User, KRS, KRSStatus } from '../../types';
import * as ReactRouterDOM from 'react-router-dom';
import { Users, Bell, CheckCircle, Eye } from 'lucide-react';

interface Submission {
    krs: KRS;
    student: User;
}

const AdvisorDashboard: React.FC = () => {
    const { user } = useAuth();
    const navigate = ReactRouterDOM.useNavigate();
    const [adviseeCount, setAdviseeCount] = useState(0);
    const [pendingKRS, setPendingKRS] = useState<Submission[]>([]);
    const [approvedKRSCount, setApprovedKRSCount] = useState(0);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            if (user) {
                try {
                    const [advisees, submissions] = await Promise.all([
                        getAdviseesByAdvisorId(user.id),
                        getSubmissionsForAdvisor(user.id)
                    ]);
                    setAdviseeCount(advisees.length);
                    setPendingKRS(submissions.filter(s => s.krs.status === KRSStatus.SUBMITTED));
                    setApprovedKRSCount(submissions.filter(s => s.krs.status === KRSStatus.APPROVED_ADVISOR || s.krs.status === KRSStatus.APPROVED_KAPRODI).length);
                } catch (error) {
                    console.error("Failed to fetch advisor dashboard data:", error);
                } finally {
                    setLoading(false);
                }
            }
        }
        fetchData();
    }, [user]);

    return (
        <div className="space-y-6">
            <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard title="Total Mahasiswa Bimbingan" value={adviseeCount} icon={Users} color="blue" onClick={() => navigate('/advisor/advisees')} />
                <StatCard title="KRS Menunggu Validasi" value={pendingKRS.length} icon={Bell} color="yellow" onClick={() => navigate('/advisor/approvals')} />
                <StatCard title="KRS Selesai Validasi" value={approvedKRSCount} icon={CheckCircle} color="green" onClick={() => navigate('/advisor/approvals-history')} />
            </div>

            <div className="bg-white p-6 rounded-xl shadow-md">
                <h3 className="text-lg font-semibold text-gray-800">Daftar Validasi KRS</h3>
                {loading ? <p>Loading...</p> : pendingKRS.length === 0 ? (
                    <p className="text-center text-gray-500 mt-4">Tidak ada KRS yang menunggu validasi.</p>
                ) : (
                <div className="overflow-x-auto mt-4">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="table-header">NIM</th>
                                <th className="table-header">Nama Mahasiswa</th>
                                <th className="table-header">SKS</th>
                                <th className="table-header">Status</th>
                                <th className="table-header">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {pendingKRS.map(({ student, krs }) => (
                                <tr key={student.id}>
                                    <td className="table-cell">{student.nim_nidn}</td>
                                    <td className="table-cell font-medium">{student.name}</td>
                                    <td className="table-cell">{krs.totalSks}</td>
                                    <td className="table-cell">
                                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800">
                                            Menunggu
                                        </span>
                                    </td>
                                    <td className="table-cell">
                                        <ReactRouterDOM.Link to={`/advisor/approvals/${student.id}`} className="text-primary-600 hover:text-primary-800 flex items-center text-sm">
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

const StatCard = ({ title, value, icon: Icon, color, onClick }: { title: string; value: number; icon: React.ElementType; color: string, onClick?: () => void }) => {
    const colors: { [key: string]: string } = {
        blue: 'bg-blue-100 text-blue-600',
        yellow: 'bg-yellow-100 text-yellow-600',
        green: 'bg-green-100 text-green-600',
    };
    const isClickable = !!onClick;
    return (
        <div 
            className={`bg-white p-6 rounded-xl shadow-md flex items-center space-x-4 ${isClickable ? 'cursor-pointer hover:shadow-lg transition-shadow' : ''}`}
            onClick={onClick}
        >
            <div className={`p-3 rounded-full ${colors[color]}`}>
                <Icon className="h-7 w-7" />
            </div>
            <div>
                <p className="text-sm text-gray-500">{title}</p>
                <p className="text-2xl font-bold text-gray-800">{value}</p>
            </div>
        </div>
    )
}

export default AdvisorDashboard;