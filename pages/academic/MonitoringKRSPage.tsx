
import React, { useState, useEffect, useMemo } from 'react';
import { getKRSMonitoringStats, getUsers, getAllKRS, getCourses } from '../../services/dataService';
import { ShieldCheck, User, Users, Clock, CheckCircle, FilePen, Eye, X } from 'lucide-react';
import { User as UserType, KRS, KRSStatus, UserRole, Course } from '../../types';


// --- TYPE DEFINITIONS ---
interface ProdiStats {
    prodiName: string;
    totalStudents: number;
    notFilled: number;
    pendingAdvisor: number;
    pendingKaprodi: number;
    approved: number;
}
interface EnrichedKRS {
    krs: KRS;
    student: UserType;
    advisor: UserType | undefined;
    kaprodi: UserType | undefined;
}
type ModalStudentItem = EnrichedKRS | { student: UserType, advisor: UserType | undefined, kaprodi: UserType | undefined, krs?: undefined };
type Category = 'total' | 'processed' | 'pendingWali' | 'pendingKaprodi' | 'notFilled';

interface KrsModalData {
    student: UserType;
    krs: KRS;
    courses: Course[];
}


// --- MODAL COMPONENT (for viewing specific KRS) ---
const ViewKrsCoursesModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    data: KrsModalData | null
}> = ({ isOpen, onClose, data }) => {
    if (!isOpen || !data) return null;
    const { student, krs, courses } = data;
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center" onClick={onClose}>
            <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl m-4" onClick={e => e.stopPropagation()}>
                <div className="flex items-center justify-between p-4 border-b">
                    <h3 className="text-lg font-semibold text-gray-800">Detail KRS: {student.name}</h3>
                    <button onClick={onClose} className="p-1 rounded-full text-gray-400 hover:bg-gray-100"><X size={20}/></button>
                </div>
                <div className="p-6 max-h-[70vh] overflow-y-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-800">Kode</th>
                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-800">Mata Kuliah</th>
                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-800">SKS</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {courses.map(c => <tr key={c.id}>
                                <td className="px-4 py-2 text-sm text-black">{c.code}</td>
                                <td className="px-4 py-2 text-sm font-medium text-black">{c.name}</td>
                                <td className="px-4 py-2 text-sm text-black">{c.sks}</td>
                            </tr>)}
                        </tbody>
                        <tfoot>
                            <tr className="bg-gray-50 font-bold">
                                <td colSpan={2} className="px-4 py-2 text-right text-black">Total SKS</td>
                                <td className="px-4 py-2 text-black">{krs.totalSks}</td>
                            </tr>
                        </tfoot>
                    </table>
                </div>
            </div>
        </div>
    );
};

// --- INLINE DETAIL VIEW COMPONENT ---
const DetailTableView: React.FC<{
    title: string;
    items: ModalStudentItem[];
    onViewKrs: (item: EnrichedKRS) => void;
    onClose: () => void;
}> = ({ title, items, onViewKrs, onClose }) => {
     return (
        <div className="bg-white p-6 rounded-xl shadow-md mt-6">
             <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
                <button onClick={onClose} className="p-1 rounded-full text-gray-400 hover:bg-gray-100"><X size={20}/></button>
            </div>
             <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                     <thead className="bg-gray-50">
                        <tr>
                            <th className="th-cell">NIM</th>
                            <th className="th-cell">Nama Mahasiswa</th>
                            <th className="th-cell">Prodi</th>
                            <th className="th-cell">Dosen Wali</th>
                            <th className="th-cell">Kaprodi</th>
                            <th className="th-cell">Status</th>
                            <th className="th-cell">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                    {items.map(item => {
                        const { student, advisor, kaprodi, krs } = item;
                        return (
                            <tr key={student.id}>
                                <td className="td-cell">{student.nim_nidn}</td>
                                <td className="td-cell font-medium">{student.name}</td>
                                <td className="td-cell">{student.studyProgram}</td>
                                <td className="td-cell">{advisor?.name || 'N/A'}</td>
                                <td className="td-cell">{kaprodi?.name || 'N/A'}</td>
                                <td className="td-cell text-xs">{krs?.status || 'Belum Mengisi'}</td>
                                <td className="td-cell">
                                    {krs && krs.status !== KRSStatus.NOT_FILLED && (
                                        <button onClick={() => onViewKrs(item as EnrichedKRS)} className="text-primary-600 hover:text-primary-800 flex items-center text-sm">
                                            <Eye size={16} className="mr-1"/> Lihat KRS
                                        </button>
                                    )}
                                </td>
                            </tr>
                        )
                    })}
                    </tbody>
                </table>
                 {items.length === 0 && <p className="text-center text-gray-500 py-8">Tidak ada data untuk ditampilkan.</p>}
            </div>
        </div>
    );
};


// --- MAIN PAGE COMPONENT ---
const MonitoringKRSPage: React.FC = () => {
    const [prodiStats, setProdiStats] = useState<ProdiStats[]>([]);
    const [loading, setLoading] = useState(true);
    
    // State for detailed data
    const [allStudents, setAllStudents] = useState<UserType[]>([]);
    const [allLecturers, setAllLecturers] = useState<UserType[]>([]);
    const [allKRS, setAllKRS] = useState<KRS[]>([]);
    const [allCourses, setAllCourses] = useState<Course[]>([]);

    // State for inline detail view
    const [activeCategory, setActiveCategory] = useState<Category | null>(null);

    // State for view KRS modal
    const [viewKrsModal, setViewKrsModal] = useState<{ isOpen: boolean; data: KrsModalData | null }>({ isOpen: false, data: null });


    useEffect(() => {
        const fetchData = async () => {
            try {
                const [prodiStatsData, users, krsData, coursesData] = await Promise.all([
                    getKRSMonitoringStats(),
                    getUsers(),
                    getAllKRS(),
                    getCourses()
                ]);
                setProdiStats(prodiStatsData);
                setAllStudents(users.filter(u => u.role === UserRole.STUDENT));
                setAllLecturers(users.filter(u => u.role !== UserRole.STUDENT));
                setAllKRS(krsData);
                setAllCourses(coursesData);
            } catch (error) {
                console.error("Failed to fetch KRS monitoring stats:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const overallStats = useMemo(() => {
        const krsStudentIds = new Set(allKRS.map(k => k.studentId));
        return {
            totalSubmissions: allKRS.length,
            processed: allKRS.filter(k => k.status === KRSStatus.APPROVED_KAPRODI).length,
            pendingWali: allKRS.filter(k => k.status === KRSStatus.SUBMITTED).length,
            pendingKaprodi: allKRS.filter(k => k.status === KRSStatus.APPROVED_ADVISOR).length,
            notFilled: allStudents.filter(s => !krsStudentIds.has(s.id)).length,
        }
    }, [allKRS, allStudents]);

    const enrichedData = useMemo(() => {
         return allKRS.map(krs => {
            const student = allStudents.find(s => s.id === krs.studentId);
            if (!student) return null;
            const advisor = allLecturers.find(l => l.id === student.advisorId);
            const kaprodi = allLecturers.find(l => l.role === UserRole.KAPRODI && l.studyProgram === student.studyProgram);
            return { krs, student, advisor, kaprodi };
        }).filter((item): item is EnrichedKRS => item !== null);
    }, [allKRS, allStudents, allLecturers]);

    const displayedData = useMemo(() => {
        if (!activeCategory) return null;

        let title = '';
        let items: ModalStudentItem[] = [];

        switch(activeCategory) {
            case 'total':
                title = 'Total Pengajuan KRS';
                items = enrichedData;
                break;
            case 'processed':
                title = 'KRS Selesai Diproses';
                items = enrichedData.filter(d => d.krs.status === KRSStatus.APPROVED_KAPRODI);
                break;
            case 'pendingWali':
                title = 'KRS Menunggu Dosen Wali';
                items = enrichedData.filter(d => d.krs.status === KRSStatus.SUBMITTED);
                break;
            case 'pendingKaprodi':
                title = 'KRS Menunggu Kaprodi';
                items = enrichedData.filter(d => d.krs.status === KRSStatus.APPROVED_ADVISOR);
                break;
            case 'notFilled':
                title = 'Mahasiswa Belum Mengisi KRS';
                const krsStudentIds = new Set(allKRS.map(k => k.studentId));
                const notFilledStudents = allStudents.filter(s => !krsStudentIds.has(s.id));
                items = notFilledStudents.map(student => ({
                    student,
                    advisor: allLecturers.find(l => l.id === student.advisorId),
                    kaprodi: allLecturers.find(l => l.role === UserRole.KAPRODI && l.studyProgram === student.studyProgram),
                }));
                break;
        }
        return { title, items };

    }, [activeCategory, enrichedData, allKRS, allStudents, allLecturers]);


    const handleCategoryClick = (category: Category) => {
        if (activeCategory === category) {
            setActiveCategory(null); // Toggle off if clicked again
        } else {
            setActiveCategory(category);
        }
    }

    const handleViewKrs = (item: EnrichedKRS) => {
        const studentCourses = allCourses.filter(c => item.krs.courses.includes(c.id));
        const modalData: KrsModalData = {
            student: item.student,
            krs: item.krs,
            courses: studentCourses,
        };
        setViewKrsModal({ isOpen: true, data: modalData });
    };

    if (loading) {
        return <div className="text-center mt-10">Memuat data monitoring...</div>;
    }

    return (
        <div className="space-y-6">
             <style>{`
                .th-cell { padding: 0.75rem 1rem; text-align: left; font-size: 0.75rem; font-weight: 600; color: #4B5563; text-transform: uppercase; letter-spacing: 0.05em; }
                .td-cell { padding: 0.75rem 1rem; font-size: 0.875rem; color: #374151; white-space: nowrap;}
            `}</style>
             <div>
                <h1 className="text-2xl font-bold text-gray-800">Monitoring Progres KRS</h1>
                <p className="mt-1 text-sm text-gray-500">
                    Pantau status pengisian dan validasi KRS untuk setiap program studi.
                </p>
            </div>
            
            <div className="bg-white p-6 rounded-xl shadow-md">
                <h3 className="font-semibold text-gray-800">Ringkasan Total</h3>
                 <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                    <SummaryStatCard title="Total Pengajuan KRS" value={overallStats.totalSubmissions} icon={FilePen} color="yellow" onClick={() => handleCategoryClick('total')} />
                    <SummaryStatCard title="KRS Diproses" value={overallStats.processed} icon={CheckCircle} color="green" onClick={() => handleCategoryClick('processed')} />
                    <SummaryStatCard title="Menunggu Dosen Wali" value={overallStats.pendingWali} icon={Clock} color="orange" onClick={() => handleCategoryClick('pendingWali')} />
                    <SummaryStatCard title="Menunggu Kaprodi" value={overallStats.pendingKaprodi} icon={ShieldCheck} color="purple" onClick={() => handleCategoryClick('pendingKaprodi')} />
                    <SummaryStatCard title="Belum Mengisi" value={overallStats.notFilled} icon={User} color="red" onClick={() => handleCategoryClick('notFilled')} />
                </div>
            </div>

            {activeCategory && displayedData && (
                <DetailTableView
                    title={displayedData.title}
                    items={displayedData.items}
                    onClose={() => setActiveCategory(null)}
                    onViewKrs={handleViewKrs}
                />
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {prodiStats.map(prodi => (
                    <ProdiStatCard key={prodi.prodiName} prodi={prodi} />
                ))}
            </div>

            <ViewKrsCoursesModal
                 isOpen={viewKrsModal.isOpen}
                 onClose={() => setViewKrsModal({ isOpen: false, data: null })}
                 data={viewKrsModal.data}
            />
        </div>
    );
};

const SummaryStatCard = ({ title, value, icon: Icon, color, onClick }: { title: string; value: number; icon: React.ElementType; color: string; onClick: () => void; }) => {
    const colors: { [key: string]: string } = {
        yellow: 'bg-yellow-100 text-yellow-600',
        green: 'bg-green-100 text-green-600',
        orange: 'bg-orange-100 text-orange-600',
        purple: 'bg-purple-100 text-purple-600',
        red: 'bg-red-100 text-red-600',
    };
    return (
        <div onClick={onClick} className="bg-white border p-4 rounded-lg flex items-center space-x-4 cursor-pointer hover:shadow-lg transition-shadow">
            <div className={`p-3 rounded-full ${colors[color]}`}>
                <Icon className="h-6 w-6" />
            </div>
            <div>
                <p className="text-sm text-gray-500">{title}</p>
                <p className="text-2xl font-bold text-gray-800">{value}</p>
            </div>
        </div>
    );
};


const ProdiStatCard: React.FC<{ prodi: ProdiStats }> = ({ prodi }) => {
    const { prodiName, totalStudents, notFilled, pendingAdvisor, pendingKaprodi, approved } = prodi;
    const completed = approved;
    const progress = totalStudents > 0 ? (completed / totalStudents) * 100 : 0;

    return (
        <div className="bg-white p-6 rounded-xl shadow-md">
            <h3 className="text-lg font-semibold text-gray-800">Program Studi {prodiName}</h3>
            
            <div className="mt-4">
                <div className="flex justify-between mb-1">
                    <span className="text-sm font-medium text-gray-700">Progress Selesai</span>
                    <span className="text-sm font-medium text-gray-700">{completed} / {totalStudents}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2.5">
                    <div className="bg-primary-600 h-2.5 rounded-full" style={{ width: `${progress}%` }}></div>
                </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-4 text-sm">
                <StatItem icon={Users} label="Total Mahasiswa" value={totalStudents} color="text-blue-500"/>
                <StatItem icon={User} label="Belum Mengisi" value={notFilled} color="text-red-500"/>
                <StatItem icon={Clock} label="Menunggu Dosen Wali" value={pendingAdvisor} color="text-yellow-500"/>
                <StatItem icon={ShieldCheck} label="Menunggu Kaprodi" value={pendingKaprodi} color="text-purple-500"/>
                 <StatItem icon={CheckCircle} label="Selesai Disetujui" value={approved} color="text-green-500"/>
            </div>
        </div>
    )
}

const StatItem = ({ icon: Icon, label, value, color }: {icon: React.ElementType, label: string, value: number, color: string}) => (
    <div className="flex items-center p-3 bg-gray-50 rounded-lg">
        <Icon className={`h-5 w-5 mr-3 ${color}`} />
        <div>
            <p className="font-semibold text-gray-800">{value}</p>
            <p className="text-xs text-gray-500">{label}</p>
        </div>
    </div>
)

export default MonitoringKRSPage;
