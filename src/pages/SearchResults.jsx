import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const SearchResults = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const [buses, setBuses] = useState([]);
    const [loading, setLoading] = useState(true);

    const source = searchParams.get('source');
    const destination = searchParams.get('destination');
    const date = searchParams.get('date');

    useEffect(() => {
        const fetchBuses = async () => {
            try {
                const response = await axios.get(`http://localhost:3000/api/public/search?source=${encodeURIComponent(source)}&destination=${encodeURIComponent(destination)}&date=${date}`);
                setBuses(response.data);
            } catch (error) {
                console.error('Error fetching buses:', error);
            } finally {
                setLoading(false);
            }
        };

        if (source && destination && date) {
            fetchBuses();
        }
    }, [source, destination, date]);

    if (loading) return (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
            <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
            <p className="text-blue-gray-600 font-medium">Finding the best routes for you...</p>
        </div>
    );

    return (
        <div className="max-w-5xl mx-auto py-12 px-6">
            <div className="mb-10 text-center md:text-left">
                <h2 className="text-3xl font-extrabold text-blue-gray-900">Available Journeys</h2>
                <p className="text-blue-gray-500 mt-2 font-medium">
                    {source} → {destination} on <span className="text-blue-600 underline underline-offset-4 decoration-2">{date}</span>
                </p>
            </div>

            <div className="grid grid-cols-1 gap-6">
                {buses.length === 0 ? (
                    <div className="text-center py-20 bg-blue-gray-50 rounded-3xl border-2 border-dashed border-blue-gray-200">
                        <p className="text-blue-gray-400 text-lg font-semibold">No buses found for this route yet.</p>
                        <button onClick={() => navigate('/')} className="mt-4 text-blue-600 font-bold hover:underline">Try another date</button>
                    </div>
                ) : buses.map(bus => (
                    <div key={bus.schedule_id} className="bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-blue-gray-100 flex flex-col md:flex-row justify-between items-center gap-6 hover:shadow-xl transition-all hover:border-blue-200 group">
                        <div className="flex-1 w-full">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                                    {bus.bus_model}
                                </div>
                                <span className="text-blue-gray-400 text-sm font-medium">Plate: {bus.plate_no}</span>
                            </div>

                            <div className="flex items-center gap-6">
                                <div className="flex flex-col">
                                    <span className="text-2xl font-black text-blue-gray-900">{bus.departure_time?.substring(0, 5) || '10:00'}</span>
                                    <span className="text-xs font-bold text-blue-gray-400 uppercase tracking-widest">{bus.source_name}</span>
                                </div>
                                <div className="flex-1 h-[2px] bg-blue-gray-100 relative max-w-[100px]">
                                    <div className="absolute -top-1.5 left-0 w-3 h-3 border-2 border-blue-gray-300 rounded-full bg-white" />
                                    <div className="absolute -top-1.5 right-0 w-3 h-3 border-2 border-blue-gray-300 rounded-full bg-white" />
                                </div>
                                <div className="flex flex-col text-right">
                                    <span className="text-2xl font-black text-blue-gray-900">Arrival</span>
                                    <span className="text-xs font-bold text-blue-gray-400 uppercase tracking-widest">{bus.destination_name}</span>
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-row md:flex-col items-center md:items-end justify-between w-full md:w-auto gap-4 pt-6 md:pt-0 border-t md:border-t-0 md:border-l border-blue-gray-50 md:pl-8">
                            <div className="text-center md:text-right">
                                <span className="block text-3xl font-black text-blue-600">{bus.price} ETB</span>
                                <span className="text-xs font-bold text-blue-gray-400 uppercase tracking-widest">per traveler</span>
                            </div>
                            <button
                                onClick={() => navigate(`/booking/${bus.schedule_id}`)}
                                className="bg-blue-gray-900 text-white px-8 py-3 rounded-2xl font-bold hover:bg-blue-600 transition-colors shadow-lg active:scale-95"
                            >
                                Select Seats
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default SearchResults;
