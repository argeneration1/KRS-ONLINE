
import React from 'react';
// Fix: Changed to a namespace import to address module resolution issues with 'react-router-dom'.
import * as ReactRouterDOM from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { UserRole, PaymentStatus } from '../types';
import { 
    LayoutDashboard, FileText, History, Wallet, User, LogOut, 
    Users, ShieldCheck, ClipboardList, Book, Settings, BarChart2, Clock, CheckCircle, GraduationCap, Landmark, Calendar
} from 'lucide-react';

const studentNav = [
  { name: 'Beranda', to: '/student/dashboard', icon: LayoutDashboard, requiredStatus: null },
  { name: 'Registrasi KRS', to: '/student/krs/fill', icon: FileText, requiredStatus: PaymentStatus.LUNAS },
  { name: 'Lihat KRS', to: '/student/krs/result', icon: ClipboardList, requiredStatus: null },
  { name: 'Jadwal Kuliah', to: '/student/schedule', icon: Calendar, requiredStatus: null },
  { name: 'Riwayat Akademik', to: '/student/academic-history', icon: History, requiredStatus: null },
  { name: 'Pembayaran', to: '/student/payment', icon: Wallet, requiredStatus: null },
  { name: 'Profil', to: '/student/profile', icon: User, requiredStatus: null },
];

const advisorNav = [
  { name: 'Dashboard', to: '/advisor/dashboard', icon: LayoutDashboard },
  { name: 'Validasi KRS', to: '/advisor/approvals', icon: Clock },
  { name: 'Riwayat Validasi', to: '/advisor/approvals-history', icon: CheckCircle },
  { name: 'Mahasiswa Bimbingan', to: '/advisor/advisees', icon: Users },
];

const kaprodiNav = [
  { name: 'Dashboard', to: '/kaprodi/dashboard', icon: LayoutDashboard },
  { name: 'Validasi KRS', to: '/kaprodi/validations', icon: Clock },
  { name: 'Riwayat Validasi', to: '/kaprodi/validations-history', icon: CheckCircle },
  { name: 'Laporan', to: '/kaprodi/reports', icon: BarChart2 },
];

const academicNav = [
  { name: 'Dashboard', to: '/academic/dashboard', icon: LayoutDashboard },
  { name: 'Mahasiswa', to: '/academic/mahasiswa', icon: Users },
  { name: 'Dosen', to: '/academic/dosen', icon: Users },
  { name: 'Mata Kuliah', to: '/academic/courses', icon: Book },
  { name: 'Pengelolaan Jadwal', to: '/academic/schedule', icon: Calendar },
  { name: 'Monitoring KRS', to: '/academic/monitoring', icon: ShieldCheck },
  { name: 'Keuangan', to: '/academic/finance', icon: Landmark },
  { name: 'Pengaturan', to: '/academic/settings', icon: Settings },
];

const NavLink: React.FC<{ to: string, children: React.ReactNode, isDisabled?: boolean }> = ({ to, children, isDisabled }) => {
    const activeLinkClass = 'bg-primary-100 text-primary-700 border-r-4 border-primary-500 font-semibold';
    const inactiveLinkClass = 'text-gray-600 hover:bg-gray-50 hover:text-gray-900';
    const disabledLinkClass = 'text-gray-400 cursor-not-allowed bg-gray-50';

    const baseClasses = 'flex items-center px-6 py-4 text-sm font-medium transition-colors duration-150';

    if (isDisabled) {
        return (
            <div className={`${baseClasses} ${disabledLinkClass}`} title="Selesaikan pembayaran untuk membuka menu ini">
                {children}
            </div>
        );
    }
    
    return (
        <ReactRouterDOM.NavLink
            to={to}
            className={({ isActive }) => `${baseClasses} ${isActive ? activeLinkClass : inactiveLinkClass}`}
        >
            {children}
        </ReactRouterDOM.NavLink>
    );
};


const Sidebar: React.FC = () => {
  const { user, logout } = useAuth();

  let navLinks: any[] = [];
  switch (user?.role) {
    case UserRole.STUDENT:
      navLinks = studentNav;
      break;
    case UserRole.ADVISOR:
      navLinks = advisorNav;
      break;
    case UserRole.KAPRODI:
      navLinks = kaprodiNav;
      break;
    case UserRole.ACADEMIC:
      navLinks = academicNav;
      break;
  }

  return (
    <div className="flex flex-col w-64 bg-white border-r border-gray-200">
      <div className="flex items-center justify-start h-20 px-6 border-b border-gray-200">
        <GraduationCap className="h-8 w-8 text-primary-600 mr-2" />
        <span className="text-xl font-bold text-primary-800">STMIK KREATINDO</span>
      </div>
      <div className="flex-1 flex flex-col pt-5 overflow-y-auto">
        <nav className="flex-1">
          {navLinks.map((link) => {
            const isDisabled = link.requiredStatus && user?.paymentStatus !== link.requiredStatus;
            
            return (
                <NavLink 
                    key={link.name} 
                    to={link.to} 
                    isDisabled={isDisabled} 
                >
                  <link.icon className="h-5 w-5 mr-4" />
                  <span>{link.name}</span>
                </NavLink>
            );
          })}
        </nav>
        <div className="px-6 py-4 mt-auto">
            <button
              onClick={logout}
              className="flex items-center w-full px-6 py-4 text-sm font-medium text-gray-600 rounded-lg hover:bg-gray-50 hover:text-gray-900"
            >
              <LogOut className="h-5 w-5 mr-4" />
              <span>Logout</span>
            </button>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
