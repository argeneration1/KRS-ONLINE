
import React, { useState } from 'react';
// Fix: Changed to a namespace import to address module resolution issues with 'react-router-dom'.
import * as ReactRouterDOM from 'react-router-dom';
import { register as registerService } from '../../services/authService';
import { GraduationCap, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const RegisterPage: React.FC = () => {
  const [name, setName] = useState('');
  const [nim, setNim] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [studyProgram, setStudyProgram] = useState('Ilmu Komputer');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = ReactRouterDOM.useNavigate();
  const { login } = useAuth();


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
        const newUser = await registerService({ name, nim_nidn: nim, email, password, studyProgram });
        login(newUser);
        navigate('/');
    } catch (err: any) {
        setError(err.message);
    } finally {
        setLoading(false);
    }
  };

  const inputFieldClasses = "bg-white appearance-none rounded-lg relative block w-full px-3 py-3 border border-gray-300 placeholder-gray-500 text-gray-700 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm mt-1";

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-primary-100 to-primary-200 p-4">
      <div className="w-full max-w-lg p-8 space-y-6 bg-white rounded-2xl shadow-2xl relative">
        <ReactRouterDOM.Link to="/" className="absolute top-4 left-4 inline-flex items-center text-sm text-gray-600 hover:text-primary-600 transition-colors">
            <ArrowLeft size={16} className="mr-1" />
            Kembali ke Beranda
        </ReactRouterDOM.Link>
        <div className="text-center pt-8">
            <div className="inline-block p-3 bg-primary-100 rounded-full mb-4">
                <GraduationCap className="h-10 w-10 text-primary-600" />
            </div>
          <h2 className="text-3xl font-bold text-primary-900">Registrasi Akun Mahasiswa</h2>
          <p className="mt-2 text-gray-600">STMIK Kreatindo Manokwari</p>
        </div>
        <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
          {error && <div className="p-3 text-sm text-red-700 bg-red-100 rounded-lg">{error}</div>}
          
          <div>
            <label className="font-medium text-gray-700">Nama Lengkap</label>
            <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className={inputFieldClasses}/>
          </div>
          <div>
            <label className="font-medium text-gray-700">NIM (Nomor Induk Mahasiswa)</label>
            <input type="text" required value={nim} onChange={(e) => setNim(e.target.value)} className={inputFieldClasses}/>
          </div>
          <div>
            <label className="font-medium text-gray-700">Program Studi</label>
            <select value={studyProgram} onChange={(e) => setStudyProgram(e.target.value)} className={`${inputFieldClasses} bg-white`}>
                <option>Ilmu Komputer</option>
                <option>Teknologi Informasi</option>
                <option>Sistem Informasi</option>
            </select>
          </div>
           <div>
            <label className="font-medium text-gray-700">Email</label>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={inputFieldClasses}/>
          </div>
          <div>
            <label className="font-medium text-gray-700">Password</label>
            <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className={inputFieldClasses}/>
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:bg-primary-300 mt-4"
            >
              {loading ? 'Memproses...' : 'Registrasi'}
            </button>
          </div>
        </form>
         <p className="text-sm text-center text-gray-600">
            Sudah punya akun?{' '}
            <ReactRouterDOM.Link to="/login" className="font-medium text-primary-600 hover:text-primary-500">
              Login
            </ReactRouterDOM.Link>
          </p>
      </div>
    </div>
  );
};

export default RegisterPage;
