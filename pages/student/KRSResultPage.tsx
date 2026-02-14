

import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { getKRSByStudentId, getCourseById, getUserById, getUsers } from '../../services/dataService';
import { Course, KRS, KRSStatus, User, UserRole } from '../../types';
import { Printer, CheckCircle } from 'lucide-react';

const KRSResultPage: React.FC = () => {
  const { user } = useAuth();
  const [krs, setKrs] = useState<KRS | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [advisor, setAdvisor] = useState<User | null>(null);
  const [kaprodi, setKaprodi] = useState<User | null>(null);
  const [lecturers, setLecturers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const printRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchData = async () => {
      if (user) {
        try {
          const krsData = await getKRSByStudentId(user.id);
          setKrs(krsData || null);

          if (krsData) {
            const courseDetails = await Promise.all(
              krsData.courses.map(id => getCourseById(id))
            );
            setCourses(courseDetails.filter((c): c is Course => c !== undefined));
          }

          const allUsers = await getUsers();
          setLecturers(allUsers.filter(u => u.role !== UserRole.STUDENT));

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
          console.error("Failed to fetch KRS result:", error);
        } finally {
          setLoading(false);
        }
      }
    };
    fetchData();
  }, [user]);

  const handlePrint = () => {
    const printContent = printRef.current;
    if (printContent) {
        const WinPrint = window.open('', '', 'left=0,top=0,width=800,height=900,toolbar=0,scrollbars=0,status=0');
        if(WinPrint){
            WinPrint.document.write(printContent.innerHTML);
            WinPrint.document.close();
            WinPrint.focus();
            WinPrint.print();
            WinPrint.close();
        }
    }
  };

  if (loading) {
    return <div>Memuat hasil KRS...</div>;
  }
  
  if (!krs || krs.status !== KRSStatus.APPROVED_KAPRODI) {
    return (
        <div className="bg-white p-6 rounded-lg shadow-md text-center">
            <h1 className="text-2xl font-bold text-primary-800">Hasil KRS Belum Tersedia</h1>
            <p className="mt-4 text-gray-600">
                Kartu Rencana Studi Anda belum disetujui sepenuhnya atau belum diisi.
            </p>
        </div>
    )
  }

  return (
    <div>
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Hasil Kartu Rencana Studi</h1>
        <button
          onClick={handlePrint}
          className="flex items-center px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700"
        >
          <Printer className="mr-2 h-4 w-4" /> Cetak KRS
        </button>
      </div>

      <div ref={printRef} className="mt-8 bg-white p-8 rounded-lg shadow-md text-gray-900">
        <style type="text/css" media="print">
          {`
            @page { size: auto;  margin: 20mm; }
            body { -webkit-print-color-adjust: exact; color: #000 !important; }
            .no-print { display: none; }
          `}
        </style>
        <div className="text-center border-b-2 pb-4 border-gray-800">
          <h2 className="text-2xl font-bold">KARTU RENCANA STUDI</h2>
          <h3 className="text-xl font-semibold">STMIK KREATINDO MANOKWARI</h3>
          <p>Tahun Akademik {krs.academicYear} - Semester {krs.semester}</p>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 text-sm">
          <div>
            <p><span className="font-semibold">Nama Mahasiswa:</span> {user?.name}</p>
            <p><span className="font-semibold">NIM:</span> {user?.nim_nidn}</p>
          </div>
          <div>
            <p><span className="font-semibold">Program Studi:</span> {user?.studyProgram}</p>
            <p><span className="font-semibold">Semester:</span> {user?.semester}</p>
            <p><span className="font-semibold">Dosen Wali:</span> {advisor?.name}</p>
          </div>
        </div>
        
        <div className="mt-6">
          <table className="min-w-full divide-y divide-gray-300 border border-gray-300">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-4 py-2 text-left text-xs font-semibold text-gray-900 border-r">No</th>
                <th className="px-4 py-2 text-left text-xs font-semibold text-gray-900 border-r">Kode MK</th>
                <th className="px-4 py-2 text-left text-xs font-semibold text-gray-900 border-r">Nama Mata Kuliah</th>
                <th className="px-4 py-2 text-left text-xs font-semibold text-gray-900 border-r">Jadwal & Ruang</th>
                <th className="px-4 py-2 text-center text-xs font-semibold text-gray-900">SKS</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-300">
              {courses.map((course, index) => (
                <tr key={course.id}>
                  <td className="px-4 py-2 border-r text-gray-900 text-sm">{index + 1}</td>
                  <td className="px-4 py-2 border-r text-gray-900 text-sm">{course.code}</td>
                  <td className="px-4 py-2 border-r text-gray-900 text-sm">{course.name}</td>
                  <td className="px-4 py-2 border-r text-gray-900 text-xs">
                    {course.schedule.map(s => (
                        <div key={s.id}>
                            <p>{s.day}, {s.startTime}-{s.endTime} ({s.room})</p>
                            <p>Dosen: {lecturers.find(l=>l.id === s.lecturerId)?.name}</p>
                        </div>
                    ))}
                  </td>
                  <td className="px-4 py-2 text-center text-gray-900 text-sm">{course.sks}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
                <tr className="font-bold bg-gray-100 text-gray-900">
                    <td colSpan={4} className="px-4 py-2 text-right border-t-2 border-gray-800">Total SKS</td>
                    <td className="px-4 py-2 text-center border-t-2 border-gray-800">{krs.totalSks}</td>
                </tr>
            </tfoot>
          </table>
        </div>

        <div className="mt-8 grid grid-cols-3 gap-8 text-center text-sm">
            <div>
                <p>Mahasiswa,</p>
                <br/><br/><br/>
                <p className="border-t border-gray-400 pt-1">{user?.name}</p>
            </div>
            <div>
                <p>Dosen Wali,</p>
                <br/><br/><br/>
                <p className="border-t border-gray-400 pt-1">{advisor?.name}</p>
            </div>
             <div>
                <p>Ketua Program Studi,</p>
                <br/><br/><br/>
                <p className="border-t border-gray-400 pt-1">{kaprodi ? kaprodi.name : 'N/A'}</p>
            </div>
        </div>
      </div>
    </div>
  );
};

export default KRSResultPage;