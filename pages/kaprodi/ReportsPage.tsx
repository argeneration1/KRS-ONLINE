
import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { getReportDataForKaprodi } from '../../services/dataService';
import { BarChart, Star, BookOpen, Printer } from 'lucide-react';

// Define the type here to match what dataService will return
interface ReportData {
    krsStats: { totalStudents: number; notFilled: number; pendingAdvisor: number; pendingKaprodi: number; approved: number; rejected: number; };
    performanceStats: { averageIpk: number; ipkDistribution: { label: string; count: number; }[]; };
    courseEnrollments: { courseCode: string; courseName: string; count: number; }[];
}


const ReportsPage: React.FC = () => {
    const { user } = useAuth();
    const [reportData, setReportData] = useState<ReportData | null>(null);
    const [loading, setLoading] = useState(true);
    const printRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (user) {
            getReportDataForKaprodi(user.studyProgram)
                .then(data => setReportData(data))
                .finally(() => setLoading(false));
        }
    }, [user]);
    
    const handlePrint = () => {
        const printContent = printRef.current;
        if (printContent) {
            const originalTitle = document.title;
            document.title = `Laporan Akademik - ${user?.studyProgram}`;
            const WinPrint = window.open('', '', 'left=0,top=0,width=800,height=900,toolbar=0,scrollbars=0,status=0');
            if (WinPrint) {
                WinPrint.document.write('<html><head><title>' + document.title + '</title>');
                WinPrint.document.write('<script src="https://cdn.tailwindcss.com"></script>'); // Add tailwind
                WinPrint.document.write('</head><body>');
                WinPrint.document.write(printContent.innerHTML);
                WinPrint.document.write('</body></html>');
                WinPrint.document.close();
                WinPrint.focus();
                setTimeout(() => { // Timeout to ensure styles are loaded
                    WinPrint.print();
                    WinPrint.close();
                    document.title = originalTitle;
                }, 1000);
            }
        }
    };


    if (loading) return <div className="text-center mt-10">Membuat laporan...</div>;
    if (!reportData) return <div className="text-center mt-10 text-gray-500">Tidak dapat memuat data laporan.</div>;
    
    const { krsStats, performanceStats, courseEnrollments } = reportData;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                     <h1 className="text-3xl font-bold text-gray-900">Laporan Akademik</h1>
                     <p className="mt-1 text-sm text-gray-600">
                        Ringkasan statistik untuk Program Studi {user?.studyProgram}.
                    </p>
                </div>
                <button
                  onClick={handlePrint}
                  className="inline-flex items-center px-4 py-2 bg-primary-600 text-white text-sm font-semibold rounded-lg hover:bg-primary-700 shadow-sm"
                >
                  <Printer className="mr-2 h-4 w-4" /> Cetak Laporan
                </button>
            </div>
            
            <div ref={printRef} className="space-y-6">
                {/* KRS Stats */}
                <div className="bg-white p-6 rounded-xl shadow-md">
                    <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center"><BarChart className="mr-3 text-primary-600"/>Statistik KRS</h3>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        <StatBox label="Total Mahasiswa" value={krsStats.totalStudents} />
                        <StatBox label="Sudah Mengisi KRS" value={krsStats.totalStudents - krsStats.notFilled} />
                        <StatBox label="Belum Mengisi KRS" value={krsStats.notFilled} />
                        <StatBox label="Menunggu Dosen Wali" value={krsStats.pendingAdvisor} />
                        <StatBox label="Menunggu Kaprodi" value={krsStats.pendingKaprodi} />
                        <StatBox label="Disetujui" value={krsStats.approved} />
                    </div>
                </div>

                {/* Performance Stats */}
                <div className="bg-white p-6 rounded-xl shadow-md">
                    <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center"><Star className="mr-3 text-yellow-500"/>Statistik Kinerja Mahasiswa</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="md:col-span-1 p-4 bg-gray-50 rounded-lg text-center">
                            <p className="text-sm text-gray-600">IPK Rata-rata</p>
                            <p className="text-4xl font-bold text-primary-700">{performanceStats.averageIpk.toFixed(2)}</p>
                        </div>
                        <div className="md:col-span-2 p-4 bg-gray-50 rounded-lg">
                            <p className="font-semibold text-center mb-2 text-gray-700">Distribusi IPK</p>
                            <div className="space-y-2">
                            {performanceStats.ipkDistribution.map(item => (
                                <div key={item.label} className="flex items-center text-sm">
                                    <span className="w-24 text-gray-600">{item.label}</span>
                                    <div className="flex-grow bg-gray-200 rounded-full h-4">
                                        <div className="bg-blue-500 h-4 rounded-full text-white text-xs flex items-center justify-center" style={{width: `${(item.count / krsStats.totalStudents) * 100}%`}}>
                                           {item.count > 0 ? item.count : ''}
                                        </div>
                                    </div>
                                </div>
                            ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Course Enrollments */}
                <div className="bg-white p-6 rounded-xl shadow-md">
                    <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center"><BookOpen className="mr-3 text-green-600"/>Peminatan Mata Kuliah</h3>
                     <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="th-cell">Kode MK</th>
                                    <th className="th-cell">Nama Mata Kuliah</th>
                                    <th className="th-cell text-center">Jumlah Peminat</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {courseEnrollments.map(course => (
                                    <tr key={course.courseCode}>
                                        <td className="td-cell">{course.courseCode}</td>
                                        <td className="td-cell font-medium">{course.courseName}</td>
                                        <td className="td-cell text-center">{course.count}</td>
                                    </tr>
                                ))}
                                {courseEnrollments.length === 0 && (
                                    <tr>
                                        <td colSpan={3} className="text-center py-4 text-gray-500">Belum ada data peminatan.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
             <style>{`
                .th-cell { padding: 0.75rem 1rem; text-align: left; font-size: 0.75rem; font-weight: 500; color: #4B5563; text-transform: uppercase; }
                .td-cell { padding: 0.75rem 1rem; font-size: 0.875rem; color: #374151; }
            `}</style>
        </div>
    );
};

const StatBox = ({ label, value }: { label: string, value: number}) => (
    <div className="p-4 bg-gray-50 rounded-lg border">
        <p className="text-sm text-gray-600">{label}</p>
        <p className="text-2xl font-bold text-gray-800">{value}</p>
    </div>
);


export default ReportsPage;
