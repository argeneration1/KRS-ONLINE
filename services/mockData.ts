import { User, UserRole, Course, KRS, KRSStatus, AcademicRecord, Notification, PaymentStatus, Invoice, InvoiceStatus, StudyProgram, SksRule, AcademicSettings } from '../types';

export let MOCK_USERS: User[] = [
  // Students
  { id: 'mhs-003', name: 'Tri Nur Syafial Billah', email: 'tri@gmail.com', password: '123', role: UserRole.STUDENT, nim_nidn: '202401036', studyProgram: 'Ilmu Komputer', advisorId: 'dsn-001', semester: 3, ipk: 3.77, photoUrl: 'https://i.pinimg.com/736x/83/66/ae/8366ae3727eb7c0da287d197adb4f6f1.jpg', paymentStatus: PaymentStatus.BELUM_LUNAS },
  { id: 'mhs-001', name: 'Nabi Amos', email: 'amos@gmail.com', password: '123', role: UserRole.STUDENT, nim_nidn: '202401034', studyProgram: 'Ilmu Komputer', advisorId: 'dsn-001', semester: 3, ipk: 3.5, photoUrl: 'https://i.pinimg.com/236x/ab/a4/c9/aba4c914dce5ce4fca0af882444cb171.jpg', paymentStatus: PaymentStatus.LUNAS },
  { id: 'mhs-002', name: 'Alpius Saiba', email: 'alpius@gmail.com', password: '123', role: UserRole.STUDENT, nim_nidn: '202401035', studyProgram: 'Ilmu Komputer', advisorId: 'dsn-001', semester: 5, ipk: 3.6, photoUrl: 'https://i.pinimg.com/736x/af/e0/4b/afe04bfa74da9573d8a9d2a04e5ca42a.jpg', paymentStatus: PaymentStatus.LUNAS },
  { id: 'mhs-004', name: 'Hengki', email: 'hengki@gmail.com', password: '123', role: UserRole.STUDENT, nim_nidn: '212401001', studyProgram: 'Teknologi Informasi', advisorId: 'dsn-002', semester: 1, ipk: 3.8, photoUrl: 'https://i.pinimg.com/736x/f7/10/b9/f710b93a616e42d9da7192dcde9b91e9.jpg', paymentStatus: PaymentStatus.LUNAS },
  
  // Dosen Wali (Advisors)
  { id: 'dsn-001', name: 'Engelberth Worabai, M.Kom.', email: 'dosenwali@gmail.com', password: '123', role: UserRole.ADVISOR, nim_nidn: '00112233', studyProgram: 'Ilmu Komputer', photoUrl: 'https://img.pikbest.com/png-images/20240930/businessman-working-on-computer-in-office-3d-character-cartoon_10911427.png!bw700', paymentStatus: PaymentStatus.LUNAS },
  { id: 'dsn-002', name: 'Yuliana Sangka, S.Pd, M.MT.', email: 'yuliana@gmail.com', password: '123', role: UserRole.ADVISOR, nim_nidn: '00223344', studyProgram: 'Teknologi Informasi', photoUrl: 'https://png.pngtree.com/png-vector/20251004/ourmid/pngtree-professional-female-educator-avatar-character-illustration-vector-png-image_17662247.webp', paymentStatus: PaymentStatus.LUNAS },
  { id: 'dsn-003', name: 'Jennis Tonapa, S.Pd, M.MT.', email: 'jennis@gmail.com', password: '123', role: UserRole.ADVISOR, nim_nidn: '00334455', studyProgram: 'Sistem Informasi', photoUrl: 'https://png.pngtree.com/png-vector/20251004/ourmid/pngtree-modern-vector-avatar-of-woman-lecturer-with-professional-outfit-png-image_17662251.webp', paymentStatus: PaymentStatus.LUNAS },
  { id: 'dsn-004', name: 'Sabinus Rainer N. Christy, M.Pd.', email: 'sabinus@gmail.com', password: '123', role: UserRole.LECTURER, nim_nidn: '00445566', studyProgram: 'Ilmu Komputer', photoUrl: 'https://png.pngtree.com/png-vector/20250725/ourmid/pngtree-cartoon-male-lecturer-character-elements-png-image_16847757.webp', paymentStatus: PaymentStatus.LUNAS },

  // Kaprodi
  { id: 'kpr-001', name: 'Sofyan, M.Kom.', email: 'kaprodi@gmail.com', password: '123', role: UserRole.KAPRODI, nim_nidn: '9988776654', studyProgram: 'Ilmu Komputer', photoUrl: 'https://png.pngtree.com/png-clipart/20240614/original/pngtree-a-boy-working-on-laptop-png-image_15328571.png', paymentStatus: PaymentStatus.LUNAS },
  { id: 'kpr-002', name: 'Mardewi, M.Kom.', email: 'mardewi@gmail.com', password: '123', role: UserRole.KAPRODI, nim_nidn: '0726048501', studyProgram: 'Teknologi Informasi', photoUrl: 'https://img.freepik.com/foto-premium/model-animasi-3d-wanita-untuk-pajangan-produk-hijab_1243427-6837.jpg?semt=ais_hybrid&w=740&q=80', paymentStatus: PaymentStatus.LUNAS },
  // Akademik
  { id: 'akd-001', name: 'Akademik', email: 'akademik@gmail.com', password: '123', role: UserRole.ACADEMIC, nim_nidn: '11223344', studyProgram: 'Administrasi', photoUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop', paymentStatus: PaymentStatus.LUNAS },
];

export let MOCK_COURSES: Course[] = [
  // Semester 1
  { id: 'crs-01', code: 'INF101', name: 'Dasar Pemrograman', sks: 3, semester: 1, studyProgramId: 'prodi-2', description: '...', schedule: [{ id: 'sch-01', day: 'Senin', startTime: '08:00', endTime: '10:30', room: 'A101', lecturerId: 'dsn-002'}] },
  { id: 'crs-02', code: 'INF102', name: 'Kalkulus I', sks: 3, semester: 1, studyProgramId: 'prodi-1', description: '...', schedule: [{ id: 'sch-02', day: 'Selasa', startTime: '10:00', endTime: '12:30', room: 'B201', lecturerId: 'dsn-001'}] },
  
  // Semester 3
  { id: 'crs-03', code: 'CRE301', name: 'Manajemen SDM & Kewirausahaan', sks: 2, semester: 3, studyProgramId: 'prodi-3', description: '...', schedule: [{ id: 'sch-03', day: 'Senin', startTime: '08:00', endTime: '09:40', room: 'A301', lecturerId: 'dsn-003'}] },
  { id: 'crs-04', code: 'TEI301', name: 'Interaksi Manusia dan Komputer', sks: 2, semester: 3, studyProgramId: 'prodi-1', description: '...', schedule: [{ id: 'sch-04', day: 'Senin', startTime: '10:00', endTime: '11:40', room: 'A302', lecturerId: 'dsn-001'}] },
  { id: 'crs-05', code: 'TEI302', name: 'Logika Matematika', sks: 3, semester: 3, studyProgramId: 'prodi-1', description: '...', schedule: [{ id: 'sch-05', day: 'Selasa', startTime: '08:00', endTime: '10:30', room: 'B101', lecturerId: 'dsn-001'}] },
  { id: 'crs-06', code: 'TEI303', name: 'Analisis dan Perancangan Sistem', sks: 3, semester: 3, studyProgramId: 'prodi-3', description: '...', schedule: [{ id: 'sch-06', day: 'Rabu', startTime: '13:00', endTime: '15:30', room: 'B102', lecturerId: 'dsn-003'}] },
  { id: 'crs-07', code: 'TEI304', name: 'Kecerdasan Buatan', sks: 3, semester: 3, studyProgramId: 'prodi-1', description: '...', schedule: [{ id: 'sch-07', day: 'Kamis', startTime: '08:00', endTime: '10:30', room: 'C201', lecturerId: 'dsn-001'}] },
  { id: 'crs-08', code: 'TEI305', name: 'Struktur Data', sks: 3, semester: 3, studyProgramId: 'prodi-1', description: '...', schedule: [{ id: 'sch-08', day: 'Jumat', startTime: '08:00', endTime: '10:30', room: 'C202', lecturerId: 'dsn-001'}] },
  { id: 'crs-09', code: 'TEI306', name: 'Jaringan Komputer', sks: 3, semester: 3, studyProgramId: 'prodi-1', description: '...', schedule: [{ id: 'sch-09', day: 'Jumat', startTime: '13:00', endTime: '15:30', room: 'LAB-JRK', lecturerId: 'dsn-001'}] },

  // Semester 5
  { id: 'crs-10', code: 'TEI501', name: 'Sistem Operasi', sks: 3, semester: 5, studyProgramId: 'prodi-1', description: '...', schedule: [{ id: 'sch-10', day: 'Senin', startTime: '13:00', endTime: '15:30', room: 'D301', lecturerId: 'dsn-001'}] },
  { id: 'crs-11', code: 'TEI502', name: 'Keamanan Informasi', sks: 3, semester: 5, studyProgramId: 'prodi-1', description: '...', schedule: [{ id: 'sch-11', day: 'Selasa', startTime: '13:00', endTime: '15:30', room: 'D302', lecturerId: 'dsn-001'}] },
];

export let MOCK_KRS: KRS[] = [
  { 
    id: 'krs-001', 
    studentId: 'mhs-001', 
    academicYear: '2025/2026', 
    semester: 'Ganjil', 
    courses: ['crs-03', 'crs-04', 'crs-05', 'crs-06', 'crs-07', 'crs-08', 'crs-09'], 
    totalSks: 19, 
    status: KRSStatus.APPROVED_KAPRODI,
    submissionDate: '2025-08-10',
    advisorNotes: 'Sudah bagus, pertahankan.',
    kaprodiNotes: 'Disetujui.'
  },
  { 
    id: 'krs-002', 
    studentId: 'mhs-002', 
    academicYear: '2025/2026', 
    semester: 'Ganjil', 
    courses: ['crs-10', 'crs-11'], 
    totalSks: 6, 
    status: KRSStatus.SUBMITTED,
    submissionDate: '2025-08-11',
  },
];

export let MOCK_ACADEMIC_HISTORY: AcademicRecord[] = [
    {
        studentId: 'mhs-003',
        history: [
            {
                semester: 1,
                ips: 3.80,
                ipk: 3.80,
                courses: [
                    { code: 'INF101', name: 'Dasar Pemrograman', sks: 3 },
                    { code: 'INF102', name: 'Kalkulus I', sks: 3 },
                ]
            },
             {
                semester: 2,
                ips: 3.75,
                ipk: 3.77,
                courses: [
                    { code: 'INF201', name: 'Struktur Data', sks: 3 },
                    { code: 'INF202', name: 'Aljabar Linear', sks: 3 },
                ]
            }
        ]
    },
    {
        studentId: 'mhs-001',
        history: [
            {
                semester: 1,
                ips: 3.50,
                ipk: 3.50,
                courses: [
                    { code: 'INF101', name: 'Dasar Pemrograman', sks: 3 },
                    { code: 'INF102', name: 'Kalkulus I', sks: 3 },
                ]
            },
             {
                semester: 2,
                ips: 3.50,
                ipk: 3.50,
                courses: [
                    { code: 'INF201', name: 'Struktur Data', sks: 3 },
                    { code: 'INF202', name: 'Aljabar Linear', sks: 3 },
                ]
            }
        ]
    }
];

export let MOCK_NOTIFICATIONS: Notification[] = [
    { id: 'notif-1', userId: 'mhs-003', message: 'Jangan lupa untuk mengisi KRS sebelum tanggal 15 Agustus 2025.', link: '/student/krs/fill', read: false, timestamp: '3 hari yang lalu' },
    { id: 'notif-2', userId: 'mhs-001', message: 'KRS Anda untuk semester Ganjil 2025/2026 telah disetujui oleh Kaprodi.', link: '/student/krs/result', read: true, timestamp: '1 minggu yang lalu' },
    { id: 'notif-3', userId: 'dsn-001', message: 'Mahasiswa "Alpius Saiba" telah mengajukan KRS untuk divalidasi.', link: '/advisor/approvals/mhs-002', read: false, timestamp: '1 hari yang lalu' },
];

export let MOCK_INVOICES: Invoice[] = [
    { id: 'inv-001', studentId: 'mhs-001', description: 'Biaya SPP Semester Ganjil 2025/2026', amount: 3500000, dueDate: '2025-08-15', status: InvoiceStatus.PAID, paidDate: '2025-08-01' },
    { id: 'inv-002', studentId: 'mhs-002', description: 'Biaya SPP Semester Ganjil 2025/2026', amount: 3500000, dueDate: '2025-08-15', status: InvoiceStatus.PAID, paidDate: '2025-08-02' },
    { id: 'inv-003', studentId: 'mhs-003', description: 'Biaya SPP Semester Ganjil 2025/2026', amount: 3500000, dueDate: '2025-08-15', status: InvoiceStatus.UNPAID },
];

export let MOCK_STUDY_PROGRAMS: StudyProgram[] = [
    { id: 'prodi-1', name: 'Ilmu Komputer', isActive: true },
    { id: 'prodi-2', name: 'Teknologi Informasi', isActive: true },
    { id: 'prodi-3', name: 'Sistem Informasi', isActive: true },
];

export let MOCK_SKS_RULES: SksRule[] = [
    { ipkMin: 3.00, sksMax: 23 },
    { ipkMin: 2.50, sksMax: 21 },
    { ipkMin: 2.00, sksMax: 18 },
    { ipkMin: 0.00, sksMax: 15 },
];

export let MOCK_SETTINGS: AcademicSettings = {
    academicYear: '2025/2026',
    krsStartDate: '2025-08-01',
    krsEndDate: '2025-08-15',
};