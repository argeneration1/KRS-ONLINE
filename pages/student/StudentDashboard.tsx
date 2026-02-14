import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { getKRSByStudentId, getUsers } from '../../services/dataService';
import { KRS, KRSStatus, User, PaymentStatus, UserRole } from '../../types';
import * as ReactRouterDOM from 'react-router-dom';
import { CheckCircle, XCircle, CreditCard, ShieldAlert } from 'lucide-react';
import Stepper from '../../components/Stepper';


const StudentDashboard: React.FC = () => {
    const { user } = useAuth();
    const [krs, setKrs] = useState<KRS | null>(null);
    const [advisor, setAdvisor] = useState<User | null>(null);
    const [kaprodi, setKaprodi] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            if (user) {
                try {
                    setLoading(true);
                    const [krsData, allUsers] = await Promise.all([
                        getKRSByStudentId(user.id),
                        getUsers()
                    ]);

                    setKrs(krsData || null);

                    if (user.advisorId) {
                        const advisorData = allUsers.find(u => u.id === user.advisorId);
                        setAdvisor(advisorData || null);
                    }

                    if (user.studyProgram) {
                        const kaprodiData = allUsers.find(
                            u => u.role === UserRole.KAPRODI && u.studyProgram === user.studyProgram
                        );
                        setKaprodi(kaprodiData || null);
                    }
                } catch (error) {
                    console.error("Failed to fetch dashboard data:", error);
                } finally {
                    setLoading(false);
                }
            }
        };

        fetchData();
    }, [user]);
    
    const getActiveStep = (status: KRSStatus | undefined) => {
        switch (status) {
            case KRSStatus.NOT_FILLED:
            case KRSStatus.DRAFT:
            case KRSStatus.REJECTED_ADVISOR:
            case KRSStatus.REJECTED_KAPRODI:
                return 0; // Isi KRS
            case KRSStatus.SUBMITTED:
                return 1; // Validasi Wali
            case KRSStatus.APPROVED_ADVISOR:
                return 2; // Validasi Kaprodi
            case KRSStatus.APPROVED_KAPRODI:
                return 3; // Selesai
            default:
                return 0;
        }
    };

    if (loading) {
        return <div className="text-center mt-10">Loading dashboard...</div>;
    }

    const isRejected = krs?.status === KRSStatus.REJECTED_ADVISOR || krs?.status === KRSStatus.REJECTED_KAPRODI;
    const isApproved = krs?.status === KRSStatus.APPROVED_KAPRODI;
    const paymentComplete = user?.paymentStatus === PaymentStatus.LUNAS;

    return (
        <div className="space-y-6">
            <div className="p-6 bg-white rounded-xl shadow-md">
                <div className="flex items-center space-x-4">
                    <img 
                      className="h-16 w-16 rounded-full object-cover" 
                      src={user?.photoUrl || `https://ui-avatars.com/api/?name=${user?.name}&background=dbeafe&color=1e40af`} 
                      alt="User Avatar" 
                    />
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800">Selamat datang, {user?.name}!</h1>
                        <p className="text-gray-500">Siap untuk merencanakan studimu?</p>
                    </div>
                </div>
            </div>

            <div className="p-6 bg-white rounded-xl shadow-md">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">Informasi Akademik</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {advisor && (
                        <InfoCard person={advisor} role="Dosen Wali" />
                    )}
                    {kaprodi && (
                        <InfoCard person={kaprodi} role="Ketua Program Studi" />
                    )}
                </div>
            </div>

            <div className={`p-6 ${paymentComplete ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'} border rounded-xl shadow-sm`}>
                <div className={`flex items-center ${paymentComplete ? 'text-green-800' : 'text-red-800'}`}>
                    {paymentComplete ? <CheckCircle className="h-6 w-6 mr-3"/> : <ShieldAlert className="h-6 w-6 mr-3"/>}
                    <h2 className="text-lg font-semibold">{paymentComplete ? 'Siap Melakukan Registrasi' : 'Tindakan Diperlukan'}</h2>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
                    <div className="flex justify-between items-center p-3 bg-white rounded-md">
                        <span className="text-gray-600">Status Akademik</span>
                        <span className="font-semibold text-green-600 px-2 py-1 bg-green-100 rounded-full text-xs">Aktif</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-white rounded-md">
                        <span className="text-gray-600">Status Pembayaran</span>
                        {paymentComplete ? (
                             <span className="font-semibold text-green-600 px-2 py-1 bg-green-100 rounded-full text-xs">Lunas</span>
                        ) : (
                             <span className="font-semibold text-red-600 px-2 py-1 bg-red-100 rounded-full text-xs">Belum Lunas</span>
                        )}
                    </div>
                </div>
                {!paymentComplete && (
                    <div className="mt-4 text-center">
                         <ReactRouterDOM.Link
                            to="/student/payment"
                            className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition shadow-sm"
                        >
                           <CreditCard className="mr-2 h-4 w-4"/> Selesaikan Pembayaran
                        </ReactRouterDOM.Link>
                    </div>
                )}
            </div>

            {isRejected && (
                <div className="p-6 bg-red-50 border border-red-200 rounded-xl shadow-sm">
                     <div className="flex items-center text-red-800">
                        <XCircle className="h-6 w-6 mr-3"/>
                        <h2 className="text-lg font-semibold">KRS Perlu Revisi</h2>
                    </div>
                    <p className="mt-2 text-red-700 text-sm">
                        {krs?.status === KRSStatus.REJECTED_ADVISOR ? `Ditolak Dosen Wali: ${krs.advisorNotes}` : `Ditolak Kaprodi: ${krs.kaprodiNotes}`}
                    </p>
                </div>
            )}


            <div className="p-6 bg-white rounded-xl shadow-md">
                <h2 className="text-lg font-semibold text-gray-800">STATUS KRS SEMESTER INI</h2>
                <p className="text-sm text-gray-500">Tahun Ajaran Ganjil 2025/2026</p>

                <div className="my-6">
                    <Stepper steps={['Isi KRS', 'Validasi Wali', 'Validasi Kaprodi']} activeStep={getActiveStep(krs?.status)} />
                </div>
                
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                    <p className="text-gray-600 font-semibold">{krs?.status || 'Belum Mengisi'}</p>
                </div>
                
                <div className="mt-6 grid grid-cols-2 md:grid-cols-3 gap-4 text-center">
                    <div>
                        <p className="text-sm text-gray-500">SKS Terdaftar</p>
                        <p className="font-bold text-lg text-primary-700">{krs?.totalSks || 0} SKS</p>
                    </div>
                     <div>
                        <p className="text-sm text-gray-500">SKS Maksimal</p>
                        <p className="font-bold text-lg text-gray-700">23 SKS</p>
                    </div>
                    <div>
                        <p className="text-sm text-gray-500">Tgl Pengajuan</p>
                        <p className="font-bold text-lg text-gray-700">{krs?.submissionDate || '-'}</p>
                    </div>
                </div>

                 <div className="mt-8 text-center">
                    <ReactRouterDOM.Link
                        to={isApproved ? "/student/krs/result" : "/student/krs/fill"}
                        className={`inline-block px-8 py-3 text-white font-semibold rounded-lg transition shadow-sm ${
                            paymentComplete 
                            ? 'bg-primary-600 hover:bg-primary-700' 
                            : 'bg-gray-400 cursor-not-allowed'
                        }`}
                        onClick={(e) => !paymentComplete && e.preventDefault()}
                        aria-disabled={!paymentComplete}
                    >
                       {isApproved ? 'Lihat Hasil KRS' : (isRejected ? 'Revisi KRS' : (krs?.status === KRSStatus.NOT_FILLED ? 'Mulai isi KRS' : 'Lanjutkan KRS'))}
                    </ReactRouterDOM.Link>
                    {!paymentComplete && (
                        <p className="text-xs text-red-600 mt-2">Selesaikan pembayaran untuk melanjutkan pengisian KRS.</p>
                    )}
                </div>
            </div>
        </div>
    );
};

const InfoCard: React.FC<{ person: User, role: string }> = ({ person, role }) => (
    <div className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg border">
        <img
            className="h-14 w-14 rounded-full object-cover"
            src={person.photoUrl || `https://ui-avatars.com/api/?name=${person.name}&background=dbeafe&color=1e40af`}
            alt={`${role} Avatar`}
        />
        <div>
            <p className="font-semibold text-gray-800">{person.name}</p>
            <p className="text-sm text-gray-500">{role}</p>
        </div>
    </div>
);

export default StudentDashboard;