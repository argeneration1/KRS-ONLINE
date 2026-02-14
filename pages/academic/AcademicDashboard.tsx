import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Book, Users, GraduationCap, FilePen, Clock, CheckCircle } from 'lucide-react';
import * as ReactRouterDOM from 'react-router-dom';
import { getUsers, getCourses, getKRSMonitoringStats } from '../../services/dataService';
import { UserRole } from '../../types';

const AcademicDashboard: React.FC = () => {
    const { user } = useAuth();
    const navigate = ReactRouterDOM.useNavigate();
    const [stats, setStats] = useState({ students: 0, lecturers: 0, courses: 0 });
    const [krsStats, setKrsStats] = useState({ totalSubmissions: 0, processed: 0, pending: 0 });

    useEffect(() => {
        const fetchData = async () => {
            const users = await getUsers();
            const courses = await getCourses();
            setStats({
                students: users.filter(u => u.role === UserRole.STUDENT).length,
                lecturers: users.filter(u => u.role === UserRole.ADVISOR || u.role === UserRole.KAPRODI || u.role === UserRole.LECTURER).length,
                courses: courses.length
            });

            const krsMonitoringData = await getKRSMonitoringStats();
            const totalSubmissions = krsMonitoringData.reduce((acc, s) => acc + (s.totalStudents - s.notFilled), 0);
            const processed = krsMonitoringData.reduce((acc, s) => acc + s.approved, 0);
            const pending = krsMonitoringData.reduce((acc, s) => acc + s.pendingAdvisor + s.pendingKaprodi, 0);
            setKrsStats({ totalSubmissions, processed, pending });
        }
        fetchData();
    }, []);

    return (
        <div className="space-y-6">
            <div className="bg-white p-6 rounded-xl shadow-md">
                <h3 className="font-semibold text-gray-800">Ringkasan Data Akademik</h3>
                <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-6">
                    <StatCard title="Total Mahasiswa" value={stats.students} icon={GraduationCap} color="blue" onClick={() => navigate('/academic/mahasiswa')} />
                    <StatCard title="Total Dosen" value={stats.lecturers} icon={Users} color="indigo" onClick={() => navigate('/academic/dosen')} />
                    <StatCard title="Total Mata Kuliah" value={stats.courses} icon={Book} color="teal" onClick={() => navigate('/academic/courses')} />
                </div>
            </div>
            
            <div className="bg-white p-6 rounded-xl shadow-md">
                <h3 className="font-semibold text-gray-800">Statistik Sistem KRS</h3>
                 <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-6">
                    <StatCard title="Total Pengajuan KRS" value={krsStats.totalSubmissions} icon={FilePen} color="yellow" onClick={() => navigate('/academic/monitoring')} />
                    <StatCard title="KRS Diproses" value={krsStats.processed} icon={CheckCircle} color="green" onClick={() => navigate('/academic/monitoring')} />
                    <StatCard title="KRS Menunggu" value={krsStats.pending} icon={Clock} color="orange" onClick={() => navigate('/academic/monitoring')} />
                </div>
            </div>
        </div>
    );
};

const StatCard = ({ title, value, icon: Icon, color, onClick }: { title: string; value: number; icon: React.ElementType; color: string; onClick?: () => void }) => {
    const colors: { [key: string]: string } = {
        blue: 'bg-blue-100 text-blue-600',
        indigo: 'bg-indigo-100 text-indigo-600',
        teal: 'bg-teal-100 text-teal-600',
        yellow: 'bg-yellow-100 text-yellow-600',
        green: 'bg-green-100 text-green-600',
        orange: 'bg-orange-100 text-orange-600',
    };
    const isClickable = !!onClick;

    return (
        <div 
            onClick={onClick}
            className={`bg-white border p-4 rounded-lg flex items-center space-x-4 ${isClickable ? 'cursor-pointer hover:shadow-lg transition-shadow' : ''}`}
        >
            <div className={`p-3 rounded-full ${colors[color]}`}>
                <Icon className="h-6 w-6" />
            </div>
            <div>
                <p className="text-sm text-gray-500">{title}</p>
                <p className="text-2xl font-bold text-gray-800">{value}</p>
            </div>
        </div>
    )
}

export default AcademicDashboard;