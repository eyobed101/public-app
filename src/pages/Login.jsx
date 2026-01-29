import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'sonner';

const Login = () => {
    const [formData, setFormData] = useState({ email: '', password: '' });
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.post('http://localhost:3000/api/auth/passenger/login', formData);
            if (res.data.token) {
                localStorage.setItem('token', res.data.token);
                localStorage.setItem('passenger', JSON.stringify(res.data.passenger));
                console.log('Token stored:', res.data.token.substring(0, 10) + '...');
                toast.success('Login Successful!');
                navigate('/'); // Redirect to Home to ensure fresh state
            } else {
                toast.error('Login failed: No token received.');
            }
        } catch (err) {
            console.error('Login error:', err);
            toast.error(err.response?.data?.message || 'Login failed. Please check your credentials.');
        }
    };

    return (
        <div className="flex items-center justify-center min-h-[70vh]">
            <div className="bg-white p-10 rounded-3xl shadow-2xl w-full max-w-md border border-blue-gray-50">
                <h2 className="text-3xl font-black text-blue-gray-900 mb-2">Welcome Back</h2>
                <p className="text-blue-gray-500 mb-8 font-medium italic">Sign in to your passenger account</p>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-blue-gray-400 uppercase tracking-widest ml-1">Email Address</label>
                        <input
                            type="email"
                            className="w-full bg-blue-gray-50 border-none p-4 rounded-2xl focus:ring-4 focus:ring-blue-100 transition-all font-semibold"
                            placeholder="passenger@example.com"
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            required
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-blue-gray-400 uppercase tracking-widest ml-1">Password</label>
                        <input
                            type="password"
                            className="w-full bg-blue-gray-50 border-none p-4 rounded-2xl focus:ring-4 focus:ring-blue-100 transition-all font-semibold"
                            placeholder="••••••••"
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            required
                        />
                    </div>
                    <button type="submit" className="w-full h-14 bg-blue-600 text-white font-black text-lg rounded-2xl shadow-lg hover:bg-blue-700 transition-all active:scale-95">
                        Log In
                    </button>
                    <p className="text-center text-blue-gray-500 font-medium">
                        Don't have an account? <Link to="/register" className="text-blue-600 font-bold hover:underline">Sign up</Link>
                    </p>
                </form>
            </div>
        </div>
    );
};

export default Login;
