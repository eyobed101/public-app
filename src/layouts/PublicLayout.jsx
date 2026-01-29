import React from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';

const PublicLayout = () => {
    const navigate = useNavigate();
    const token = localStorage.getItem('token');
    const passengerData = localStorage.getItem('passenger');
    const passenger = passengerData ? JSON.parse(passengerData) : null;

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('passenger');
        navigate('/login');
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            <nav className="bg-white shadow p-4 border-b border-blue-gray-50">
                <div className="container mx-auto flex justify-between items-center">
                    <Link to="/" className="text-2xl font-black text-blue-600 tracking-tight">Tripways</Link>
                    <div className="flex items-center space-x-6 font-bold text-sm uppercase tracking-wider">
                        <Link to="/" className="text-blue-gray-600 hover:text-blue-600 transition-colors">Home</Link>
                        {token && <Link to="/my-bookings" className="text-blue-gray-600 hover:text-blue-600 transition-colors">My Bookings</Link>}
                        {token ? (

                            <>
                                <span className="text-blue-gray-400">|</span>
                                <div className="flex items-center gap-4">
                                    <span className="text-blue-gray-900">Hello, {passenger?.firstName}</span>
                                    <button onClick={handleLogout} className="text-red-500 hover:text-red-600 transition-colors">Logout</button>
                                </div>
                            </>
                        ) : (
                            <>
                                <Link to="/login" className="text-blue-gray-600 hover:text-blue-600 transition-colors">Login</Link>
                                <Link to="/register" className="bg-blue-600 text-white px-5 py-2 rounded-xl hover:bg-blue-700 transition-all shadow-md shadow-blue-100">Sign Up</Link>
                            </>
                        )}
                        <Link to="http://localhost:5173/login" className="text-blue-gray-400 hover:text-blue-900 transition-colors text-xs">Agent Port</Link>
                    </div>
                </div>
            </nav>
            <main className="flex-grow container mx-auto p-4">
                <Outlet />
            </main>
            <footer className="bg-gray-800 text-white p-4 text-center">
                &copy; {new Date().getFullYear()} Tripways. All rights reserved.
            </footer>
        </div>
    );
};

export default PublicLayout;
