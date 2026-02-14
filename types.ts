export enum UserRole {
  STUDENT = 'mahasiswa',
  LECTURER = 'dosen',
  ADVISOR = 'dosen_wali',
  KAPRODI = 'kaprodi',
  ACADEMIC = 'akademik'
}

export enum PaymentStatus {
  LUNAS = 'Lunas',
  BELUM_LUNAS = 'Belum Lunas',
}

export interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
  role: UserRole;
  nim_nidn: string; // NIM for students, NIDN for lecturers
  studyProgram: string;
  advisorId?: string; // Only for students
  semester?: number;
  ipk?: number;
  photoUrl?: string;
  paymentStatus: PaymentStatus;
}

export interface Schedule {
  id: string;
  day: 'Senin' | 'Selasa' | 'Rabu' | 'Kamis' | 'Jumat';
  startTime: string; // "HH:mm"
  endTime: string; // "HH:mm"
  room: string;
  lecturerId: string;
}

export interface Course {
  id: string;
  code: string;
  name: string;
  sks: number;
  semester: number;
  studyProgramId: string;
  description: string;
  schedule: Schedule[];
}

export enum KRSStatus {
  DRAFT = 'Draft',
  SUBMITTED = 'Menunggu Persetujuan Dosen Wali',
  APPROVED_ADVISOR = 'Menunggu Validasi Kaprodi',
  APPROVED_KAPRODI = 'Disetujui',
  REJECTED_ADVISOR = 'Ditolak Dosen Wali',
  REJECTED_KAPRODI = 'Ditolak Kaprodi',
  NOT_FILLED = 'Belum Mengisi',
}

export interface KRS {
  id: string;
  studentId: string;
  academicYear: string;
  semester: 'Ganjil' | 'Genap';
  courses: string[]; // array of course IDs
  totalSks: number;
  status: KRSStatus;
  submissionDate?: string;
  advisorNotes?: string;
  kaprodiNotes?: string;
}

export interface SemesterRecord {
    semester: number;
    ips: number;
    ipk: number;
    courses: {
        code: string;
        name: string;
        sks: number;
    }[];
}

export interface AcademicRecord {
    studentId: string;
    history: SemesterRecord[];
}

export interface Notification {
  id: string;
  userId: string;
  message: string;
  link: string;
  read: boolean;
  timestamp: string;
}

export enum InvoiceStatus {
    PAID = 'Lunas',
    UNPAID = 'Belum Lunas',
    PENDING = 'Menunggu Konfirmasi',
}

export interface Invoice {
    id: string;
    studentId: string;
    description: string;
    amount: number;
    dueDate: string;
    paidDate?: string;
    status: InvoiceStatus;
    proofOfPaymentUrl?: string;
}

export interface StudyProgram {
  id: string;
  name: string;
  isActive: boolean;
}

export interface SksRule {
  ipkMin: number;
  sksMax: number;
}

export interface AcademicSettings {
  academicYear: string;
  krsStartDate: string;
  krsEndDate: string;
}