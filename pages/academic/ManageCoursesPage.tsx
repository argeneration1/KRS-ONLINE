import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { getCourses, addCourse, updateCourse, deleteCourse, getStudyPrograms } from '../../services/dataService';
import { Course, StudyProgram } from '../../types';
import { Edit, Trash, PlusCircle, Search, Info } from 'lucide-react';
import CourseFormModal from '../../components/CourseFormModal';
import DeleteConfirmationModal from '../../components/DeleteConfirmationModal';

const ManageCoursesPage: React.FC = () => {
    const [courses, setCourses] = useState<Course[]>([]);
    const [studyPrograms, setStudyPrograms] = useState<StudyProgram[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [semesterFilter, setSemesterFilter] = useState('');
    const [studyProgramFilter, setStudyProgramFilter] = useState('');
    
    const [isFormModalOpen, setIsFormModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
    const [isSaving, setIsSaving] = useState(false);

    const fetchCourses = useCallback(async () => {
        setLoading(true);
        try {
            const [coursesData, programsData] = await Promise.all([
                getCourses(),
                getStudyPrograms()
            ]);
            setCourses(coursesData);
            setStudyPrograms(programsData);
        } catch (error) {
            console.error("Failed to fetch courses:", error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchCourses();
    }, [fetchCourses]);

    const handleOpenAddModal = () => {
        setSelectedCourse(null);
        setIsFormModalOpen(true);
    };

    const handleOpenEditModal = (course: Course) => {
        setSelectedCourse(course);
        setIsFormModalOpen(true);
    };

    const handleOpenDeleteModal = (course: Course) => {
        setSelectedCourse(course);
        setIsDeleteModalOpen(true);
    };

    const handleSaveCourse = async (courseData: Partial<Course>) => {
        setIsSaving(true);
        try {
            if (selectedCourse) {
                await updateCourse(selectedCourse.id, courseData);
            } else {
                await addCourse(courseData);
            }
            await fetchCourses();
            setIsFormModalOpen(false);
        } catch (error) {
            console.error("Failed to save course:", error);
        } finally {
            setIsSaving(false);
        }
    };
    
    const handleDeleteCourse = async () => {
        if (!selectedCourse) return;
        setIsSaving(true);
        try {
            await deleteCourse(selectedCourse.id);
            await fetchCourses();
            setIsDeleteModalOpen(false);
        } catch (error) {
            console.error("Failed to delete course:", error);
        } finally {
            setIsSaving(false);
        }
    };

    const filteredCourses = useMemo(() =>
        courses.filter(course =>
            (course.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            course.code.toLowerCase().includes(searchTerm.toLowerCase())) &&
            (semesterFilter === '' || course.semester.toString() === semesterFilter) &&
            (studyProgramFilter === '' || course.studyProgramId === studyProgramFilter)
        ),
        [courses, searchTerm, semesterFilter, studyProgramFilter]
    );

    if (loading) return <div className="text-center mt-10">Memuat data matakuliah...</div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                     <h1 className="text-2xl font-bold text-gray-800">Kelola Data Mata Kuliah</h1>
                     <p className="mt-1 text-sm text-gray-500">Tambah, ubah, atau hapus data matakuliah dalam sistem.</p>
                </div>
                <button onClick={handleOpenAddModal} className="inline-flex items-center px-4 py-2 bg-primary-600 text-white text-sm font-semibold rounded-lg hover:bg-primary-700 shadow-sm">
                    <PlusCircle className="mr-2 h-5 w-5"/> Tambah Mata Kuliah
                </button>
            </div>
            
             <div className="p-4 bg-blue-50 border-l-4 border-blue-400 text-blue-800 rounded-r-lg">
                <div className="flex">
                    <div className="flex-shrink-0">
                        <Info className="h-5 w-5 text-blue-500"/>
                    </div>
                    <div className="ml-3">
                        <p className="text-sm">
                            Pengelolaan jadwal (hari, jam, dosen, ruangan) kini dilakukan di menu <strong>Pengelolaan Jadwal</strong>.
                        </p>
                    </div>
                </div>
            </div>

            <div className="bg-white p-4 rounded-xl shadow-sm flex flex-col md:flex-row gap-4">
                <div className="relative flex-grow">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20}/>
                    <input 
                        type="text"
                        placeholder="Cari mata kuliah..."
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 bg-white text-gray-700 placeholder-gray-500"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="flex gap-4">
                    <select 
                        className="w-full md:w-auto px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 bg-white text-gray-700"
                        value={semesterFilter}
                        onChange={e => setSemesterFilter(e.target.value)}
                    >
                        <option value="">Semua Semester</option>
                        {[...Array(8).keys()].map(i => <option key={i+1} value={i+1}>Semester {i+1}</option>)}
                    </select>
                    <select 
                         className="w-full md:w-auto px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 bg-white text-gray-700"
                        value={studyProgramFilter}
                        onChange={e => setStudyProgramFilter(e.target.value)}
                    >
                        <option value="">Semua Prodi</option>
                        {studyPrograms.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-md">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="table-header">Kode</th>
                                <th className="table-header">Nama</th>
                                <th className="table-header">SKS</th>
                                <th className="table-header">Semester</th>
                                <th className="table-header">Program Studi</th>
                                <th className="table-header">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {filteredCourses.map((course) => (
                                <tr key={course.id} className="hover:bg-gray-50">
                                    <td className="table-cell">{course.code}</td>
                                    <td className="table-cell font-medium">{course.name}</td>
                                    <td className="table-cell">{course.sks}</td>
                                    <td className="table-cell">{course.semester}</td>
                                    <td className="table-cell">{studyPrograms.find(p => p.id === course.studyProgramId)?.name || 'N/A'}</td>
                                    <td className="table-cell">
                                        <div className="flex space-x-4">
                                            <button onClick={() => handleOpenEditModal(course)} className="text-blue-500 hover:text-blue-700"><Edit size={18}/></button>
                                            <button onClick={() => handleOpenDeleteModal(course)} className="text-red-500 hover:text-red-700"><Trash size={18}/></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <CourseFormModal
                isOpen={isFormModalOpen}
                onClose={() => setIsFormModalOpen(false)}
                onSave={handleSaveCourse}
                courseToEdit={selectedCourse}
                isSaving={isSaving}
                studyPrograms={studyPrograms}
            />
            <DeleteConfirmationModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={handleDeleteCourse}
                userName={selectedCourse?.name || ''}
                isDeleting={isSaving}
            />

             <style>{`
                .table-header { padding: 0.75rem 1.5rem; text-align: left; font-size: 0.75rem; font-weight: 600; color: #4B5563; text-transform: uppercase; letter-spacing: 0.05em; }
                .table-cell { padding: 1rem 1.5rem; white-space: nowrap; font-size: 0.875rem; color: #374151; }
            `}</style>
        </div>
    );
};

export default ManageCoursesPage;