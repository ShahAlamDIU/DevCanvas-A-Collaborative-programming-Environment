import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function Layout() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const handleLogout = () => { logout(); navigate('/login'); };
    return (
        <div className="min-h-screen bg-gray-100">
            <nav className="bg-slate-900 text-slate-100 border-b border-slate-800 p-4 flex justify-between items-center">
                <Link to="/" className="flex items-center gap-3 text-xl font-bold">
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-indigo-600 text-white font-mono text-xs">
                        {'{ }'}
                    </span>
                    DevCanvas
                </Link>
                <div className="flex items-center gap-4">
                    <span className="text-slate-300">{user?.name}</span>
                    <button onClick={handleLogout} className="text-red-400 hover:text-red-300 hover:underline">
                        Logout
                    </button>
                </div>
            </nav>
            <main className="p-4">
                <Outlet />
            </main>
        </div>
    );
}