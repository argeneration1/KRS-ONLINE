
import React, { useState } from 'react';
// Fix: Changed to a namespace import to address module resolution issues with 'react-router-dom'.
import * as ReactRouterDOM from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { login as loginService } from '../../services/authService';
import { GraduationCap, ArrowLeft } from 'lucide-react';

const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('tri@gmail.com');
  const [password, setPassword] = useState('123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = ReactRouterDOM.useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await loginService(email, password);
      login(user);
      navigate('/');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-primary-100 to-primary-200 p-4">
      <div className="w-full max-w-md p-8 space-y-8 bg-white rounded-2xl shadow-2xl relative">
        <ReactRouterDOM.Link to="/" className="absolute top-4 left-4 inline-flex items-center text-sm text-gray-600 hover:text-primary-600 transition-colors">
            <ArrowLeft size={16} className="mr-1" />
            Kembali ke Beranda
        </ReactRouterDOM.Link>
        <div className="text-center pt-8">
            <div className="inline-block p-3 bg-primary-100 rounded-full mb-4">
                <GraduationCap className="h-10 w-10 text-primary-600" />
            </div>
          <h2 className="text-3xl font-bold text-primary-900">Login ke Akun Anda</h2>
          <p className="mt-2 text-gray-600">STMIK Kreatindo Manokwari</p>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {error && <div className="p-3 text-sm text-red-700 bg-red-100 rounded-lg">{error}</div>}
          <div className="space-y-4">
            <div>
              <label htmlFor="email-address" className="font-medium text-gray-700">
                Alamat Email
              </label>
              <input
                id="email-address"
                name="email"
                type="email"
                autoComplete="email"
                required
                className="bg-white appearance-none rounded-lg relative block w-full px-3 py-3 border border-gray-300 placeholder-gray-500 text-gray-700 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm mt-1"
                placeholder="contoh: budi@mail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="password"  className="font-medium text-gray-700">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                className="bg-white appearance-none rounded-lg relative block w-full px-3 py-3 border border-gray-300 placeholder-gray-500 text-gray-700 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm mt-1"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:bg-primary-300"
            >
              {loading ? 'Memproses...' : 'Login'}
            </button>
          </div>
        </form>
         <p className="text-sm text-center text-gray-600">
            Belum punya akun?{' '}
            <ReactRouterDOM.Link to="/register" className="font-medium text-primary-600 hover:text-primary-500">
              Registrasi
            </ReactRouterDOM.Link>
          </p>
      </div>
    </div>
  );
};

export default LoginPage;
