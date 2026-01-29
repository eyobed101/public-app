import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'sonner';

const Register = () => {
    const [formData, setFormData] = useState({ firstName: '', lastName: '', email: '', password: '', phoneNumber: '' });
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post('http://localhost:3000/api/auth/passenger/register', formData);
            toast.success('Registration successful! Please login.');
            navigate('/login');
        } catch (err) {
            console.error('Registration error:', err);
            toast.error(err.response?.data?.message || 'Registration failed.');
        }
    };

    return (
        <div className="flex items-center justify-center min-h-[80vh]">
            <div className="bg-white p-10 rounded-3xl shadow-2xl w-full max-w-md border border-blue-gray-50">
                <h2 className="text-3xl font-black text-blue-gray-900 mb-2">Create Account</h2>
                <p className="text-blue-gray-500 mb-8 font-medium italic">Join thousands of travelers today</p>
                <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                            <label className="text-[10px] font-bold text-blue-gray-400 uppercase tracking-widest ml-1">First Name</label>
                            <input
                                type="text"
                                className="w-full bg-blue-gray-50 border-none px-4 py-3 rounded-xl focus:ring-4 focus:ring-blue-100 transition-all font-semibold"
                                placeholder="John"
                                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                                required
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="text-[10px] font-bold text-blue-gray-400 uppercase tracking-widest ml-1">Last Name</label>
                            <input
                                type="text"
                                className="w-full bg-blue-gray-50 border-none px-4 py-3 rounded-xl focus:ring-4 focus:ring-blue-100 transition-all font-semibold"
                                placeholder="Doe"
                                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                                required
                            />
                        </div>
                    </div>
                    <div className="space-y-1">
                        <label className="text-[10px] font-bold text-blue-gray-400 uppercase tracking-widest ml-1">Email Address</label>
                        <input
                            type="email"
                            className="w-full bg-blue-gray-50 border-none px-4 py-3 rounded-xl focus:ring-4 focus:ring-blue-100 transition-all font-semibold"
                            placeholder="john@example.com"
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            required
                        />
                    </div>
                    <div className="space-y-1">
                        <label className="text-[10px] font-bold text-blue-gray-400 uppercase tracking-widest ml-1">Phone Number</label>
                        <input
                            type="text"
                            className="w-full bg-blue-gray-50 border-none px-4 py-3 rounded-xl focus:ring-4 focus:ring-blue-100 transition-all font-semibold"
                            placeholder="+251..."
                            onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                            required
                        />
                    </div>
                    <div className="space-y-1">
                        <label className="text-[10px] font-bold text-blue-gray-400 uppercase tracking-widest ml-1">Password</label>
                        <input
                            type="password"
                            className="w-full bg-blue-gray-50 border-none px-4 py-3 rounded-xl focus:ring-4 focus:ring-blue-100 transition-all font-semibold"
                            placeholder="••••••••"
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            required
                        />
                    </div>
                    <button type="submit" className="w-full h-14 bg-indigo-600 text-white font-black text-lg rounded-2xl shadow-lg hover:bg-indigo-700 transition-all active:scale-95">
                        Get Started
                    </button>
                    <p className="text-center text-blue-gray-500 font-medium pt-2">
                        Already have an account? <Link to="/login" className="text-indigo-600 font-bold hover:underline">Log in</Link>
                    </p>
                </form>
            </div>
        </div>
    );
};

export default Register;
