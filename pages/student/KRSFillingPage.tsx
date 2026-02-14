
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { getCourses, getKRSByStudentId, saveKRS, submitKRS, getAcademicSettings, getUsers } from '../../services/dataService';
import { Course, KRS, KRSStatus, PaymentStatus, AcademicSettings, User } from '../../types';
import { Sparkles, Save, Send, AlertCircle, Search, Trash2, CheckCircle, ShieldAlert, Calendar, AlertTriangle } from 'lucide-react';
import SmartAssistantModal from '../../components/SmartAssistantModal';
import Stepper from '../../components/Stepper';
import * as ReactRouterDOM from 'react-router-dom';


const KRSFillingPage: React.FC = () => {
  const { user } = useAuth();
  const [allCourses, setAllCourses] = useState<Course[]>([]);
  const [lecturers, setLecturers] = useState<User[]>([]);
  const [selectedCourses, setSelectedCourses] = useState<Set<string>>(new Set());
  const [krs, setKrs] = useState<KRS | null>(null);
  const [settings, setSettings] = useState<AcademicSettings | null>(null);
  const [isKrsOpen, setIsKrsOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCourseForModal, setSelectedCourseForModal] = useState<Course | null>(null);

  const fetchData = useCallback(async () => {
    if (user) {
      try {
        setLoading(true);
        const [coursesData, krsData, settingsData, allUsers] = await Promise.all([
          getCourses(),
          getKRSByStudentId(user.id),
          getAcademicSettings(),
          getUsers()
        ]);
        
        // Filter courses for student's semester or general courses
        const availableCourses = coursesData.filter(c => c.semester === user.semester || c.semester === 1);
        setAllCourses(availableCourses);
        setLecturers(allUsers.filter(u => u.role !== 'mahasiswa'));
        setSettings(settingsData);

        if (settingsData) {
            const now = new Date();
            const startDate = new Date(settingsData.krsStartDate);
            const endDate = new Date(settingsData.krsEndDate);
            endDate.setHours(23, 59, 59, 999); // Include the whole end day
            setIsKrsOpen(now >= startDate && now <= endDate);
        }

        if (krsData) {
          setKrs(krsData);
          setSelectedCourses(new Set(krsData.courses));
        }
      } catch (err) {
        setError('Gagal memuat data.');
      } finally {
        setLoading(false);
      }
    }
  }, [user]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const { totalSks, selectedCourseDetails } = useMemo(() => {
    const details = allCourses.filter((course) => selectedCourses.has(course.id));
    const sks = details.reduce((sum, course) => sum + course.sks, 0);
    return { totalSks: sks, selectedCourseDetails: details };
  }, [selectedCourses, allCourses]);


  const handleCourseSelect = (courseId: string, sks: number) => {
    const newSelected = new Set(selectedCourses);
    if (newSelected.has(courseId)) {
      newSelected.delete(courseId);
    } else {
      if (totalSks + sks > 23) {
        setError('Total SKS tidak boleh melebihi 23.');
        setTimeout(() => setError(''), 3000);
        return;
      }
      newSelected.add(courseId);
    }
    setSelectedCourses(newSelected);
  };

  const handleSubmitKRS = async () => {
    if (!user) return;
    if (selectedCourses.size === 0) {
        setError('Anda harus memilih setidaknya satu mata kuliah.');
        return;
    }
    setIsSubmitting(true);
    setError('');
    setSuccess('');
    try {
      // 1. Save locally (which sets status to DRAFT)
      await saveKRS(user.id, Array.from(selectedCourses));
      // 2. Submit (which sets status to SUBMITTED)
      await submitKRS(user.id);
      setSuccess('KRS berhasil dikirim untuk persetujuan!');
      await fetchData();
    } catch (err: any) {
      setError(err.message || 'Gagal mengirim KRS.');
    } finally {
      setIsSubmitting(false);
      setTimeout(() => setSuccess(''), 3000);
    }
  };
  
  const openAssistant = (course: Course) => {
    setSelectedCourseForModal(course);
    setIsModalOpen(true);
  };

  const filteredCourses = allCourses.filter(course =>
    course.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    course.code.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  // Logic to determine if fields are editable
  const isRejected = krs?.status === KRSStatus.REJECTED_ADVISOR || krs?.status === KRSStatus.REJECTED_KAPRODI;
  const isEditable = !krs || krs.status === KRSStatus.DRAFT || krs.status === KRSStatus.NOT_FILLED || isRejected;
  const isReadOnly = !isEditable;

  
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
    
  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('id-ID', {
        year: 'numeric', month: 'long', day: 'numeric'
    });
  };

  if (loading) return <div className="text-center mt-10">Memuat halaman pengisian KRS...</div>;
  
  if (user?.paymentStatus === PaymentStatus.BELUM_LUNAS) {
      return (
           <div className="bg-white p-8 rounded-xl shadow-md text-center">
            <ShieldAlert className="mx-auto h-12 w-12 text-red-500" />
            <h1 className="mt-4 text-2xl font-bold text-gray-800">Akses Dibatasi</h1>
            <p className="mt-2 text-gray-600 max-w-md mx-auto">
                Anda tidak dapat melakukan registrasi KRS karena masih ada tagihan pembayaran yang belum lunas. Silakan selesaikan pembayaran terlebih dahulu.
            </p>
            <ReactRouterDOM.Link 
                to="/student/payment" 
                className="mt-6 inline-block px-8 py-3 text-white font-semibold bg-primary-600 rounded-lg hover:bg-primary-700 transition shadow-sm"
            >
                Ke Halaman Pembayaran
            </ReactRouterDOM.Link>
        </div>
      )
  }

  if (!isKrsOpen) {
      return (
           <div className="bg-white p-8 rounded-xl shadow-md text-center">
            <Calendar className="mx-auto h-12 w-12 text-primary-500" />
            <h1 className="mt-4 text-2xl font-bold text-gray-800">Periode Registrasi Ditutup</h1>
            <p className="mt-2 text-gray-600 max-w-md mx-auto">
                Periode pengisian Kartu Rencana Studi untuk semester ini telah berakhir atau belum dimulai.
            </p>
            <div className="mt-4 text-sm text-gray-500">
                Jadwal Registrasi: <strong>{formatDate(settings?.krsStartDate || '')}</strong> - <strong>{formatDate(settings?.krsEndDate || '')}</strong>
            </div>
        </div>
      )
  }

  return (
    <div className="space-y-6">
      <div className="p-6 bg-white rounded-xl shadow-md">
         <h2 className="text-lg font-semibold text-gray-800">REGISTRASI MATA KULIAH</h2>
         <p className="text-sm text-gray-500">Semester {user?.semester} - Tahun Ajaran Ganjil 2025/2026</p>
         <div className="my-6">
            <Stepper steps={['Isi KRS', 'Validasi Wali', 'Validasi Kaprodi']} activeStep={getActiveStep(krs?.status)} />
         </div>
      </div>
      
      {/* Alert Boxes for Status */}
      {isRejected && (
         <div className="p-6 bg-red-50 border-l-4 border-red-500 rounded-r-lg shadow-sm">
             <div className="flex items-start">
                 <AlertTriangle className="h-6 w-6 text-red-600 mr-3 mt-0.5" />
                 <div>
                     <h3 className="text-lg font-bold text-red-800">KRS Ditolak - Perlu Revisi</h3>
                     <p className="text-red-700 mt-1">
                         Pengajuan KRS Anda dikembalikan. Silakan perbaiki mata kuliah sesuai catatan di bawah dan ajukan ulang.
                     </p>
                     <div className="mt-3 bg-white p-3 rounded border border-red-200 text-sm text-gray-800">
                         <span className="font-bold">Catatan: </span> 
                         {krs?.status === KRSStatus.REJECTED_ADVISOR ? krs.advisorNotes : krs?.kaprodiNotes}
                     </div>
                 </div>
             </div>
         </div>
      )}

      {krs?.status === KRSStatus.APPROVED_KAPRODI ? (
        <div className="p-4 bg-green-100 text-green-800 rounded-lg flex flex-col sm:flex-row items-center justify-between">
            <div className="flex items-center">
                <CheckCircle className="mr-3 flex-shrink-0"/>
                <p>Selamat! KRS Anda telah disetujui sepenuhnya.</p>
            </div>
            <ReactRouterDOM.Link 
                to="/student/krs/result" 
                className="mt-2 sm:mt-0 sm:ml-4 px-4 py-2 bg-green-600 text-white text-sm font-semibold rounded-lg hover:bg-green-700 transition-colors"
            >
                Lihat Hasil KRS
            </ReactRouterDOM.Link>
        </div>
        ) : (krs?.status === KRSStatus.SUBMITTED || krs?.status === KRSStatus.APPROVED_ADVISOR) && (
        <div className="p-4 bg-yellow-100 text-yellow-800 rounded-lg flex items-center">
            <AlertCircle className="mr-3"/>
            KRS Anda sedang dalam proses peninjauan. Anda tidak dapat mengubah pilihan mata kuliah saat ini.
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-md space-y-4">
            <h3 className="font-semibold text-gray-800 flex justify-between items-center">
                <span>Pilih Mata Kuliah</span>
                {isEditable && <span className="text-xs text-primary-600 bg-primary-50 px-2 py-1 rounded">Mode Edit Aktif</span>}
            </h3>
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20}/>
                <input 
                    type="text"
                    placeholder="Cari mata kuliah (kode atau nama)..."
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 bg-white text-gray-700 placeholder-gray-500"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
            <div className="overflow-auto border rounded-lg max-h-[400px] hide-scrollbar">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50 sticky top-0 z-10">
                  <tr>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"></th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Mata Kuliah</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">SKS</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Jadwal</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredCourses.map((course) => (
                    <tr key={course.id} className={`hover:bg-gray-50 ${isReadOnly ? 'opacity-60' : ''}`}>
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          className="h-4 w-4 text-primary-600 bg-white border-gray-400 rounded focus:ring-primary-500"
                          checked={selectedCourses.has(course.id)}
                          onChange={() => handleCourseSelect(course.id, course.sks)}
                          disabled={isReadOnly}
                        />
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-sm text-gray-900">{course.name}</p>
                        <p className="text-xs text-gray-500">{course.code}</p>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-500">{course.sks}</td>
                      <td className="px-4 py-3 text-xs text-gray-500">
                        {course.schedule.length > 0 ? course.schedule.map(s => (
                            <div key={s.id} className="mb-1">
                                <p>{s.day}, {s.startTime} - {s.endTime} ({s.room})</p>
                                <p>Dosen: {lecturers.find(l => l.id === s.lecturerId)?.name || 'N/A'}</p>
                            </div>
                        )) : 'Jadwal belum diatur'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
        </div>
        
        <div className="space-y-6">
            <div className="bg-white p-6 rounded-xl shadow-md sticky top-6">
                <h3 className="font-semibold text-gray-800 mb-4">Ringkasan KRS</h3>
                <div className="flex justify-between items-center mb-4">
                    <p className="text-gray-600">Total SKS Dipilih</p>
                    <p className={`font-bold text-lg ${totalSks > 23 ? 'text-red-500' : 'text-primary-700'}`}>{totalSks} / 23</p>
                </div>
                <div className="space-y-2 max-h-40 overflow-y-auto hide-scrollbar mb-4">
                    {selectedCourseDetails.length > 0 ? selectedCourseDetails.map(c => (
                        <div key={c.id} className="text-xs flex justify-between items-center bg-gray-50 p-2 rounded border border-gray-100">
                            <span className="text-gray-800">{c.name}</span>
                            <span className="font-semibold text-gray-800">{c.sks} SKS</span>
                        </div>
                    )) : <p className="text-xs text-center text-gray-500">Belum ada mata kuliah dipilih.</p>}
                </div>
                {error && <p className="text-red-500 text-xs mt-2 mb-2 bg-red-50 p-2 rounded">{error}</p>}
                {success && <p className="text-green-600 text-xs mt-2 mb-2 bg-green-50 p-2 rounded font-semibold">{success}</p>}
                
                {isEditable && (
                    <div className="mt-4 space-y-3">
                        <button
                            onClick={handleSubmitKRS}
                            disabled={isSubmitting || totalSks === 0}
                            className={`w-full flex justify-center items-center px-4 py-3 font-semibold text-white rounded-lg shadow-sm transition ${
                                isRejected ? 'bg-orange-600 hover:bg-orange-700' : 'bg-primary-600 hover:bg-primary-700'
                            } disabled:bg-gray-300 disabled:cursor-not-allowed`}
                        >
                            {isSubmitting ? 'Memproses...' : (isRejected ? 'Kirim Perbaikan KRS' : 'Ajukan KRS')}
                        </button>
                        <button
                            onClick={() => setSelectedCourses(new Set())}
                            disabled={isSubmitting || selectedCourses.size === 0}
                            className="w-full flex justify-center items-center px-4 py-2 font-medium text-gray-600 hover:bg-gray-100 rounded-lg disabled:opacity-50 transition"
                        >
                            <Trash2 size={16} className="mr-2"/> Reset Pilihan
                        </button>
                    </div>
                )}
            </div>
            <div className="bg-white p-6 rounded-xl shadow-md">
                 <h3 className="font-semibold text-gray-800 mb-2">Preview Jadwal</h3>
                 <div className="text-xs text-center text-gray-600">
                    {selectedCourseDetails.length > 0 ? <ReactRouterDOM.Link to="/student/schedule" className="text-primary-600 hover:underline flex items-center justify-center"><Calendar size={14} className="mr-1"/> Lihat jadwal lengkap di sini</ReactRouterDOM.Link> : 'Pilih mata kuliah untuk melihat preview jadwal.'}
                 </div>
            </div>
        </div>

      </div>

      {selectedCourseForModal && (
        <SmartAssistantModal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            course={selectedCourseForModal}
        />
      )}
    </div>
  );
};

export default KRSFillingPage;
