import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';
import {
    ClockIcon,
    CheckCircleIcon,
    XCircleIcon,
    ChevronRightIcon,
    CreditCardIcon,
    TicketIcon
} from '@heroicons/react/24/outline';

const MyBookings = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('ALL');

    useEffect(() => {
        fetchBookings();
    }, []);

    const fetchBookings = async () => {
        const token = localStorage.getItem('token');
        try {
            const res = await axios.get('http://localhost:3000/api/booking/my', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setBookings(res.data);
        } catch (error) {
            console.error('Failed to fetch bookings:', error);
            toast.error('Could not load your bookings.');
        } finally {
            setLoading(false);
        }
    };

    const statusColors = {
        'PENDING': 'bg-amber-50 text-amber-700 border-amber-100',
        'CONFIRMED': 'bg-green-50 text-green-700 border-green-100',
        'CANCELLED': 'bg-red-50 text-red-700 border-red-100'
    };

    const StatusBadge = ({ status }) => (
        <span className={`px-3 py-1 rounded-full text-xs font-bold border ${statusColors[status] || 'bg-gray-50'}`}>
            {status}
        </span>
    );

    const filteredBookings = bookings.filter(b =>
        activeTab === 'ALL' || b.status === activeTab
    );

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="max-w-5xl mx-auto py-10 px-4">
            <header className="mb-10 text-center">
                <h1 className="text-4xl font-black text-blue-gray-900 tracking-tight mb-2">My Journeys</h1>
                <p className="text-blue-gray-500 font-medium italic">Manage your reservations and view your travel history.</p>
            </header>

            {/* Tabs */}
            <div className="flex justify-center space-x-2 mb-10 p-1 bg-blue-gray-50 rounded-2xl w-fit mx-auto">
                {['ALL', 'PENDING', 'CONFIRMED', 'CANCELLED'].map(tab => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${activeTab === tab
                                ? 'bg-white text-blue-600 shadow-sm'
                                : 'text-blue-gray-400 hover:text-blue-gray-600'
                            }`}
                    >
                        {tab.charAt(0) + tab.slice(1).toLowerCase()}
                    </button>
                ))}
            </div>

            {filteredBookings.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-3xl border-2 border-dashed border-blue-gray-100">
                    <div className="bg-blue-gray-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                        <TicketIcon className="w-10 h-10 text-blue-gray-300" />
                    </div>
                    <h3 className="text-xl font-bold text-blue-gray-900 mb-2">No bookings found</h3>
                    <p className="text-blue-gray-400 mb-8">Ready for your next adventure?</p>
                    <Link to="/" className="bg-blue-600 text-white px-8 py-3 rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100">
                        Search Busses
                    </Link>
                </div>
            ) : (
                <div className="grid gap-6">
                    {filteredBookings.map((booking) => (
                        <div key={booking.id} className="bg-white rounded-3xl shadow-sm border border-blue-gray-50 hover:shadow-md transition-shadow p-6 flex flex-col md:flex-row items-center gap-6">
                            {/* Route Info */}
                            <div className="flex-grow">
                                <div className="flex items-center gap-3 mb-4">
                                    <StatusBadge status={booking.status} />
                                    <span className="text-xs font-bold text-blue-gray-300">#{booking.id}</span>
                                </div>

                                <div className="flex items-center gap-4 mb-2">
                                    <div className="text-2xl font-black text-blue-gray-900">{booking.source_station_name}</div>
                                    <ChevronRightIcon className="w-5 h-5 text-blue-gray-200" />
                                    <div className="text-2xl font-black text-blue-600">{booking.destination_name}</div>
                                </div>

                                <div className="flex items-center gap-6 text-sm text-blue-gray-500 font-medium">
                                    <div className="flex items-center gap-2">
                                        <ClockIcon className="w-4 h-4" />
                                        {new Date(booking.date).toLocaleDateString()} at {booking.departure_time || '--:--'}
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <CreditCardIcon className="w-4 h-4" />
                                        {booking.total_amount} ETB
                                    </div>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="flex flex-col gap-3 w-full md:w-auto">
                                {booking.status === 'PENDING' && (
                                    <Link
                                        to={`/payment-proof/${booking.id}`}
                                        className="bg-blue-600 text-white px-6 py-3 rounded-2xl text-center font-bold hover:bg-blue-700 transition-all shadow-sm flex items-center justify-center gap-2"
                                    >
                                        <CreditCardIcon className="w-5 h-5" />
                                        Upload Payment
                                    </Link>
                                )}
                                <button className="text-blue-gray-600 px-6 py-3 rounded-2xl text-center font-bold hover:bg-blue-gray-50 transition-all border border-blue-gray-50">
                                    View Details
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default MyBookings;
