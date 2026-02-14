import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { getAllSchedules, getStudyPrograms, getUsers, getCourses, saveSchedule, deleteSchedule } from '../../services/dataService';
import { StudyProgram, User, UserRole, Course, Schedule } from '../../types';
import { PlusCircle, Filter } from 'lucide-react';
import ScheduleFormModal from '../../components/ScheduleFormModal';
import DeleteConfirmationModal from '../../components/DeleteConfirmationModal';

interface ScheduleItem extends Schedule {
    courseName: string;
    courseCode: string;
    sks: number;
    lecturerName: string;
    courseId: string;
    studyProgramId: string;
}

const ManageSchedulePage: React.FC = () => {
    const [schedules, setSchedules] = useState<ScheduleItem[]>([]);
    const [studyPrograms, setStudyPrograms] = useState<StudyProgram[]>([]);
    const [lecturers, setLecturers] = useState<User[]>([]);
    const [courses, setCourses] = useState<Course[]>([]);
    const [loading, setLoading] = useState(true);

    const [studyProgramFilter, setStudyProgramFilter] = useState('');
    const [semesterFilter, setSemesterFilter] = useState('');

    const [isFormModalOpen, setIsFormModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [selectedSchedule, setSelectedSchedule] = useState<ScheduleItem | null>(null);

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const [schedulesData, programsData, usersData, coursesData] = await Promise.all([
                getAllSchedules(),
                getStudyPrograms(),
                getUsers(),
                getCourses()
            ]);
            setSchedules(schedulesData);
            setStudyPrograms(programsData);
            setLecturers(usersData.filter(u => u.role !== UserRole.STUDENT));
            setCourses(coursesData);
        } catch (error) {
            console.error("Failed to fetch schedule data:", error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);
    
    const handleOpenAddModal = () => {
        setSelectedSchedule(null);
        setIsFormModalOpen(true);
    };
    
    const handleOpenEditModal = (schedule: ScheduleItem) => {
        setSelectedSchedule(schedule);
        setIsFormModalOpen(true);
    };
    
    const handleOpenDeleteModal = (schedule: ScheduleItem) => {
        setSelectedSchedule(schedule);
        setIsDeleteModalOpen(true);
    };
    
    const handleSave = async (courseId: string, scheduleData: Partial<Schedule>) => {
        try {
            await saveSchedule(courseId, scheduleData);
            await fetchData();
            setIsFormModalOpen(false);
        } catch (error: any) {
            alert(`Gagal menyimpan: ${error.message}`);
        }
    };

    const handleDelete = async () => {
        if (!selectedSchedule) return;
        try {
            await deleteSchedule(selectedSchedule.courseId, selectedSchedule.id);
            await fetchData();
            setIsDeleteModalOpen(false);
        } catch (error: any) {
            alert(`Gagal menghapus: ${error.message}`);
        }
    };
    
    const filteredSchedules = useMemo(() => {
        return schedules.filter(s => {
            const course = courses.find(c => c.id === s.courseId);
            if (!course) return false;
            
            const programMatch = !studyProgramFilter || course.studyProgramId === studyProgramFilter;
            const semesterMatch = !semesterFilter || course.semester.toString() === semesterFilter;
            
            return programMatch && semesterMatch;
        });
    }, [schedules, courses, studyProgramFilter, semesterFilter]);

    const days = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'];
    const timeSlots = Array.from({ length: 11 }, (_, i) => `${String(i + 7).padStart(2, '0')}:00`);

    const scheduleByDay = useMemo(() => {
        const grouped: { [key: string]: ScheduleItem[] } = {};
        days.forEach(day => grouped[day] = []);
        filteredSchedules.forEach(item => {
            if (grouped[item.day]) {
                grouped[item.day].push(item);
            }
        });
        return grouped;
    }, [filteredSchedules]);


    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Pengelolaan Jadwal Kuliah</h1>
                    <p className="mt-1 text-sm text-gray-500">Atur jadwal kuliah untuk semua program studi.</p>
                </div>
                <button onClick={handleOpenAddModal} className="inline-flex items-center px-4 py-2 bg-primary-600 text-white text-sm font-semibold rounded-lg hover:bg-primary-700 shadow-sm">
                    <PlusCircle className="mr-2 h-5 w-5"/> Tambah Jadwal
                </button>
            </div>
            
            <div className="bg-white p-4 rounded-xl shadow-sm flex flex-col md:flex-row gap-4 items-center">
                <Filter size={20} className="text-gray-500"/>
                <span className="font-semibold text-gray-700">Filter:</span>
                <select 
                     className="w-full md:w-auto px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 bg-white text-gray-700"
                    value={studyProgramFilter}
                    onChange={e => setStudyProgramFilter(e.target.value)}
                >
                    <option value="">Semua Prodi</option>
                    {studyPrograms.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
                <select 
                    className="w-full md:w-auto px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 bg-white text-gray-700"
                    value={semesterFilter}
                    onChange={e => setSemesterFilter(e.target.value)}
                >
                    <option value="">Semua Semester</option>
                    {[...Array(8).keys()].map(i => <option key={i+1} value={i+1}>Semester {i+1}</option>)}
                </select>
            </div>

             <div className="bg-white p-2 md:p-4 rounded-xl shadow-md overflow-x-auto">
                 <div className="grid grid-cols-6 min-w-[1000px]">
                    <div className="p-2"></div>
                    {days.map(day => (
                        <div key={day} className="text-center font-semibold text-gray-700 p-2 border-b-2">{day}</div>
                    ))}
                    {timeSlots.map(time => (
                        <React.Fragment key={time}>
                            <div className="text-xs text-right text-gray-500 pr-2 pt-2 border-r">{time}</div>
                            {days.map(day => (
                                <div key={`${day}-${time}`} className="border-r border-b p-1 space-y-1">
                                    {scheduleByDay[day]
                                        .filter(item => item.startTime.startsWith(time.slice(0, 2)))
                                        .map(item => <ScheduleCard key={item.id} item={item} onEdit={handleOpenEditModal} onDelete={handleOpenDeleteModal} />)
                                    }
                                </div>
                            ))}
                        </React.Fragment>
                    ))}
                 </div>
            </div>

            <ScheduleFormModal 
                isOpen={isFormModalOpen}
                onClose={() => setIsFormModalOpen(false)}
                onSave={handleSave}
                scheduleToEdit={selectedSchedule}
                courses={courses}
                lecturers={lecturers}
            />
            {selectedSchedule && (
                <DeleteConfirmationModal
                    isOpen={isDeleteModalOpen}
                    onClose={() => setIsDeleteModalOpen(false)}
                    onConfirm={handleDelete}
                    userName={`${selectedSchedule.courseName} (${selectedSchedule.day}, ${selectedSchedule.startTime})`}
                    isDeleting={false}
                    title="Hapus Jadwal"
                    message="Apakah Anda yakin ingin menghapus jadwal ini?"
                />
            )}
        </div>
    );
};

const ScheduleCard: React.FC<{item: ScheduleItem, onEdit: (item: ScheduleItem) => void, onDelete: (item: ScheduleItem) => void}> = ({ item, onEdit, onDelete }) => {
    const timeToMinutes = (time: string) => {
        const [hours, minutes] = time.split(':').map(Number);
        return hours * 60 + minutes;
    };
    
    const duration = timeToMinutes(item.endTime) - timeToMinutes(item.startTime);
    const height = Math.max((duration / 60) * 4, 4);
    
    return (
        <div className="bg-blue-100 border-l-4 border-blue-500 rounded-md p-1.5 text-blue-900 shadow-sm text-xs relative group" style={{ minHeight: `${height}rem` }}>
            <p className="font-bold">{item.courseName}</p>
            <p>{item.startTime} - {item.endTime} | {item.room}</p>
            <p>{item.lecturerName}</p>
             <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity space-x-1">
                <button onClick={() => onEdit(item)} className="p-0.5 bg-white/50 rounded hover:bg-white">✏️</button>
                <button onClick={() => onDelete(item)} className="p-0.5 bg-white/50 rounded hover:bg-white">🗑️</button>
            </div>
        </div>
    );
};

export default ManageSchedulePage;