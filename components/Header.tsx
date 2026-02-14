
import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Bell, User as UserIcon } from 'lucide-react';
// Fix: Changed to a namespace import to address module resolution issues with 'react-router-dom'.
import * as ReactRouterDOM from 'react-router-dom';
import { getNotificationsByUserId, markNotificationAsRead } from '../services/dataService';
import { Notification } from '../types';

const Header: React.FC = () => {
  const { user } = useAuth();
  const location = ReactRouterDOM.useLocation();
  const navigate = ReactRouterDOM.useNavigate();
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const unreadCount = notifications.filter(n => !n.read).length;

  useEffect(() => {
    if (user) {
        getNotificationsByUserId(user.id).then(setNotifications);
    }
  }, [user]);

  const handleNotificationClick = async (notification: Notification) => {
    if (!notification.read) {
        await markNotificationAsRead(notification.id);
        setNotifications(notifications.map(n => n.id === notification.id ? { ...n, read: true } : n));
    }
    setNotificationOpen(false);
    if (notification.link && notification.link !== '#') {
        navigate(notification.link);
    }
  };

  const getRoleName = (role: string) => {
    const roleMap: { [key: string]: string } = {
      mahasiswa: 'Mahasiswa',
      dosen_wali: 'Dosen Wali',
      kaprodi: 'Kaprodi',
      akademik: 'Akademik',
    };
    return roleMap[role] || 'User';
  };

  const getPageTitle = () => {
    const path = location.pathname.toLowerCase();
    if (path.includes('dashboard')) return `Dashboard ${getRoleName(user?.role || '')}`;
    if (path.includes('krs/fill')) return 'Registrasi Mata Kuliah';
    if (path.includes('academic-history')) return 'Riwayat Akademik';
    if (path.includes('payment')) return 'Pembayaran';
    if (path.includes('profile')) return 'Profil Mahasiswa';
    if (path.includes('advisees')) return 'Mahasiswa Bimbingan';
    if (path.includes('approvals')) return 'Persetujuan KRS';
    if (path.includes('validations')) return 'Validasi KRS';
    if (path.includes('courses')) return 'Kelola Data Mata Kuliah';
    if (path.includes('mahasiswa')) return 'Kelola Data Mahasiswa';
    if (path.includes('dosen')) return 'Kelola Data Dosen';
    if (path.includes('monitoring')) return 'Monitoring KRS';
    if (path.includes('finance')) return 'Manajemen Keuangan';
    if (path.includes('settings')) return 'Pengaturan';

    const roleName = getRoleName(user?.role || '');
    if (roleName === 'Akademik') return 'Administrator';
    return `Dashboard ${roleName}`;
  };

  return (
    <header className="flex items-center justify-between px-6 py-4 bg-white border-b-2 border-primary-100 h-20">
      <div className="flex items-center">
        <h1 className="text-2xl font-bold text-gray-800 uppercase tracking-wider">{getPageTitle()}</h1>
      </div>
      <div className="flex items-center space-x-4">
        <div className="relative">
          <button 
            onClick={() => setNotificationOpen(!notificationOpen)} 
            className="p-2 rounded-full text-gray-500 hover:bg-gray-100 hover:text-gray-700 relative"
            aria-label="Notifikasi"
          >
            <Bell size={22} />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-600 text-xs font-bold text-white ring-2 ring-white">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>
          {notificationOpen && (
             <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-lg shadow-xl z-50 border border-gray-200">
                <div className="p-3 border-b font-semibold text-gray-700">Notifikasi</div>
                <div className="max-h-80 overflow-y-auto">
                    {notifications.length > 0 ? notifications.map(notif => (
                        <div key={notif.id} onClick={() => handleNotificationClick(notif)} className="flex items-start p-3 hover:bg-gray-50 cursor-pointer border-b">
                            {!notif.read && <div className="h-2 w-2 rounded-full bg-primary-500 mt-1.5 mr-3 flex-shrink-0"></div>}
                            <div className={`flex-grow ${notif.read ? 'ml-5' : ''}`}>
                                <p className="text-sm text-gray-700">{notif.message}</p>
                                <p className="text-xs text-gray-400 mt-1">{notif.timestamp}</p>
                            </div>
                        </div>
                    )) : (
                        <p className="text-center text-gray-500 text-sm py-8">Tidak ada notifikasi.</p>
                    )}
                </div>
            </div>
          )}
        </div>
        <div className="flex items-center space-x-3">
          <img 
            className="h-10 w-10 rounded-full object-cover" 
            src={user?.photoUrl || `https://ui-avatars.com/api/?name=${user?.name}&background=dbeafe&color=1e40af`} 
            alt="User Avatar" 
          />
          <div className="text-right hidden sm:block">
            <p className="font-semibold text-sm text-gray-800">{user?.name}</p>
            <p className="text-xs text-gray-500">{getRoleName(user?.role || '')}</p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
