import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { getAcademicHistoryByStudentId } from '../../services/dataService';
import { AcademicRecord, SemesterRecord } from '../../types';
import { ChevronDown } from 'lucide-react';

const AcademicHistoryPage: React.FC = () => {
    const { user } = useAuth();
    const [history, setHistory] = useState<AcademicRecord | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            if (user) {
                const data = await getAcademicHistoryByStudentId(user.id);
                setHistory(data || null);
                setLoading(false);
            }
        };
        fetchData();
    }, [user]);

    if (loading) {
        return <div className="text-center mt-10">Memuat riwayat akademik...</div>;
    }

    if (!history || history.history.length === 0) {
        return <div className="text-center mt-10 text-gray-500">Riwayat akademik tidak ditemukan.</div>;
    }

    return (
        <div className="space-y-4">
            {history.history.map((record) => (
                <SemesterCard key={record.semester} record={record} />
            ))}
        </div>
    );
};

const SemesterCard: React.FC<{ record: SemesterRecord }> = ({ record }) => {
    const [isOpen, setIsOpen] = useState(true);

    return (
        <div className="bg-white rounded-xl shadow-md overflow-hidden">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full flex justify-between items-center p-6 text-left"
            >
                <h2 className="text-lg font-semibold text-gray-800">Semester {record.semester}</h2>
                <ChevronDown className={`transform transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
            </button>
            {isOpen && (
                <div className="px-6 pb-6">
                    <div className="grid grid-cols-2 gap-4 mb-4">
                        <div className="bg-primary-50 p-4 rounded-lg text-center">
                            <p className="text-sm text-primary-700">IP Semester (IPS)</p>
                            <p className="text-2xl font-bold text-primary-800">{record.ips.toFixed(2)}</p>
                        </div>
                         <div className="bg-gray-100 p-4 rounded-lg text-center">
                            <p className="text-sm text-gray-600">IP Kumulatif (IPK)</p>
                            <p className="text-2xl font-bold text-gray-800">{record.ipk.toFixed(2)}</p>
                        </div>
                    </div>
                    <div className="overflow-x-auto border rounded-lg">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="th-cell">Kode</th>
                                    <th className="th-cell">Mata Kuliah</th>
                                    <th className="th-cell">SKS</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {record.courses.map(course => (
                                    <tr key={course.code}>
                                        <td className="td-cell">{course.code}</td>
                                        <td className="td-cell font-medium">{course.name}</td>
                                        <td className="td-cell">{course.sks}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
             <style>{`
                .th-cell { padding: 0.5rem 1rem; text-align: left; font-size: 0.75rem; font-weight: 600; color: #4B5563; text-transform: uppercase; }
                .td-cell { padding: 0.75rem 1rem; font-size: 0.875rem; color: #374151; }
            `}</style>
        </div>
    );
};

export default AcademicHistoryPage;
