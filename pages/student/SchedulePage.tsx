import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { getKRSByStudentId, getCourses, getUsers } from '../../services/dataService';
import { Course, KRS, User, UserRole, Schedule, KRSStatus } from '../../types';
import { Calendar, User as UserIcon, MapPin, Clock } from 'lucide-react';

interface ScheduleItem extends Schedule {
    courseName: string;
    courseCode: string;
    sks: number;
    lecturerName: string;
}

const SchedulePage: React.FC = () => {
    const { user } = useAuth();
    const [schedule, setSchedule] = useState<ScheduleItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [krsStatus, setKrsStatus] = useState<KRSStatus | null>(null);

    useEffect(() => {
        const fetchData = async () => {
            if (user) {
                try {
                    const krsData = await getKRSByStudentId(user.id);
                    setKrsStatus(krsData?.status ?? null);
                    
                    if (krsData && krsData.status === KRSStatus.APPROVED_KAPRODI) {
                        const [courses, users] = await Promise.all([getCourses(), getUsers()]);
                        const lecturers = users.filter(u => u.role !== UserRole.STUDENT);
                        
                        const krsCourses = courses.filter(c => krsData.courses.includes(c.id));
                        
                        const scheduleItems: ScheduleItem[] = [];
                        krsCourses.forEach(course => {
                            course.schedule.forEach(sch => {
                                const lecturer = lecturers.find(l => l.id === sch.lecturerId);
                                scheduleItems.push({
                                    ...sch,
                                    courseName: course.name,
                                    courseCode: course.code,
                                    sks: course.sks,
                                    lecturerName: lecturer?.name || 'N/A',
                                });
                            });
                        });
                        setSchedule(scheduleItems);
                    }
                } catch (error) {
                    console.error("Failed to fetch schedule data:", error);
                } finally {
                    setLoading(false);
                }
            }
        };
        fetchData();
    }, [user]);

    const days = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'];
    const timeSlots = useMemo(() => {
        // Generate time slots from 07:00 to 18:00
        const slots = [];
        for (let i = 7; i < 18; i++) {
            slots.push(`${String(i).padStart(2, '0')}:00`);
        }
        return slots;
    }, []);

    const scheduleByDay = useMemo(() => {
        const grouped: { [key: string]: ScheduleItem[] } = {};
        days.forEach(day => grouped[day] = []);
        schedule.forEach(item => {
            if (grouped[item.day]) {
                grouped[item.day].push(item);
            }
        });
        return grouped;
    }, [schedule]);

    if (loading) {
        return <div className="text-center mt-10">Memuat jadwal kuliah...</div>;
    }

    if (krsStatus !== KRSStatus.APPROVED_KAPRODI) {
        return (
            <div className="bg-white p-8 rounded-xl shadow-md text-center">
                <Calendar className="mx-auto h-12 w-12 text-primary-500" />
                <h1 className="mt-4 text-2xl font-bold text-gray-800">Jadwal Kuliah Belum Tersedia</h1>
                <p className="mt-2 text-gray-600 max-w-md mx-auto">
                    Jadwal kuliah akan ditampilkan di sini setelah KRS Anda disetujui sepenuhnya oleh Ketua Program Studi.
                </p>
            </div>
        );
    }
    
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-gray-900">Jadwal Kuliah</h1>
                <p className="mt-1 text-sm text-gray-600">Jadwal mingguan Anda untuk semester Ganjil 2025/2026.</p>
            </div>
            <div className="bg-white p-2 md:p-4 rounded-xl shadow-md overflow-x-auto">
                 <div className="grid grid-cols-6 min-w-[800px]">
                    <div className="p-2"></div>
                    {days.map(day => (
                        <div key={day} className="text-center font-semibold text-gray-700 p-2 border-b-2">
                            {day}
                        </div>
                    ))}

                    {timeSlots.map(time => (
                        <React.Fragment key={time}>
                            <div className="text-xs text-right text-gray-500 pr-2 pt-2 border-r">{time}</div>
                            {days.map(day => (
                                <div key={`${day}-${time}`} className="border-r border-b p-1">
                                     {scheduleByDay[day]
                                        .filter(item => item.startTime.startsWith(time.slice(0, 2)))
                                        .map(item => <ScheduleCard key={item.id} item={item} />)
                                    }
                                </div>
                            ))}
                        </React.Fragment>
                    ))}
                 </div>
            </div>
        </div>
    );
};

const ScheduleCard: React.FC<{item: ScheduleItem}> = ({ item }) => {
    const timeToMinutes = (time: string) => {
        const [hours, minutes] = time.split(':').map(Number);
        return hours * 60 + minutes;
    };
    
    const duration = timeToMinutes(item.endTime) - timeToMinutes(item.startTime);
    const height = (duration / 60) * 4; // 4rem per hour approx
    
    return (
        <div 
          className="bg-primary-100 border-l-4 border-primary-500 rounded-lg p-2 text-primary-900 shadow-sm"
          style={{ height: `${height}rem` }}
        >
            <p className="font-bold text-xs">{item.courseName}</p>
            <p className="text-xs">{item.courseCode}</p>
            <div className="mt-1 text-xs text-primary-800 space-y-0.5">
                <p className="flex items-center"><Clock size={12} className="mr-1"/>{item.startTime} - {item.endTime}</p>
                <p className="flex items-center"><MapPin size={12} className="mr-1"/>{item.room}</p>
                <p className="flex items-center"><UserIcon size={12} className="mr-1"/>{item.lecturerName}</p>
            </div>
        </div>
    );
};

export default SchedulePage;