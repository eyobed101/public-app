import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const Home = () => {
    const navigate = useNavigate();
    const [stations, setStations] = useState([]);
    const [destinations, setDestinations] = useState([]);
    const [selectedSourceId, setSelectedSourceId] = useState('');
    const [search, setSearch] = useState({
        source: '',
        destination: '',
        date: ''
    });

    useEffect(() => {
        const fetchStations = async () => {
            try {
                const response = await axios.get('http://localhost:3000/api/public/stations');
                setStations(response.data);
            } catch (error) {
                console.error('Error fetching stations:', error);
            }
        };
        fetchStations();
    }, []);

    useEffect(() => {
        if (!selectedSourceId) {
            setDestinations([]);
            return;
        }

        const fetchDestinations = async () => {
            try {
                const response = await axios.get(`http://localhost:3000/api/public/destinations/${selectedSourceId}`);
                setDestinations(response.data);
            } catch (error) {
                console.error('Error fetching destinations:', error);
            }
        };
        fetchDestinations();
    }, [selectedSourceId]);

    const handleSourceChange = (e) => {
        const stationName = e.target.value;
        const station = stations.find(s => s.station_name === stationName);
        setSearch({ ...search, source: stationName, destination: '' });
        setSelectedSourceId(station ? station.id : '');
    };

    const handleSearch = (e) => {
        e.preventDefault();
        navigate(`/search?source=${encodeURIComponent(search.source)}&destination=${encodeURIComponent(search.destination)}&date=${search.date}`);
    };

    return (
        <div className="relative min-h-[80vh] flex flex-col items-center justify-center p-6 sm:p-12 overflow-hidden">
            {/* Background Accent */}
            <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-blue-50 to-indigo-100 -z-10" />
            <div className="absolute -top-24 -right-24 w-96 h-96 bg-blue-400 opacity-10 rounded-full blur-3xl animate-pulse" />
            <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-indigo-400 opacity-10 rounded-full blur-3xl animate-pulse delay-1000" />

            <div className="text-center max-w-3xl mb-12">
                <h1 className="text-5xl sm:text-6xl font-extrabold text-blue-gray-900 mb-6 tracking-tight">
                    Travel Simple. <br />
                    <span className="text-blue-600">Travel Smart.</span>
                </h1>
                <p className="text-xl text-blue-gray-600 leading-relaxed font-medium">
                    Experience the future of bus booking in Ethiopia. Fast, secure, and always reliable.
                </p>
            </div>

            <div className="w-full max-w-5xl bg-white/80 backdrop-blur-md p-8 sm:p-10 rounded-3xl shadow-2xl border border-white/50">
                <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-4 gap-6 items-end">
                    <div className="flex flex-col gap-2">
                        <label className="text-sm font-bold text-blue-gray-700 uppercase tracking-widest ml-1">From</label>
                        <select
                            className="w-full bg-blue-gray-50 border-none p-4 rounded-2xl focus:ring-4 focus:ring-blue-100 transition-all text-blue-gray-800 font-semibold appearance-none"
                            value={search.source}
                            onChange={handleSourceChange}
                            required
                        >
                            <option value="">Select Origin</option>
                            {stations.map(s => <option key={`src-${s.id}`} value={s.station_name}>{s.station_name}</option>)}
                        </select>
                    </div>

                    <div className="flex flex-col gap-2">
                        <label className="text-sm font-bold text-blue-gray-700 uppercase tracking-widest ml-1">To</label>
                        <select
                            className={`w-full bg-blue-gray-50 border-none p-4 rounded-2xl focus:ring-4 focus:ring-blue-100 transition-all text-blue-gray-800 font-semibold appearance-none ${!selectedSourceId ? 'opacity-50 cursor-not-allowed' : ''}`}
                            value={search.destination}
                            onChange={(e) => setSearch({ ...search, destination: e.target.value })}
                            disabled={!selectedSourceId}
                            required
                        >
                            <option value="">{selectedSourceId ? 'Select Destination' : 'Select Origin First'}</option>
                            {destinations.map(d => <option key={`dest-${d.id}`} value={d.destination_name}>{d.destination_name}</option>)}
                        </select>
                    </div>

                    <div className="flex flex-col gap-2">
                        <label className="text-sm font-bold text-blue-gray-700 uppercase tracking-widest ml-1">Travel Date</label>
                        <input
                            type="date"
                            className="w-full bg-blue-gray-50 border-none p-4 rounded-2xl focus:ring-4 focus:ring-blue-100 transition-all text-blue-gray-800 font-semibold"
                            value={search.date}
                            min={new Date().toISOString().split('T')[0]}
                            onChange={(e) => setSearch({ ...search, date: e.target.value })}
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="h-[60px] bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold text-lg rounded-2xl shadow-lg shadow-blue-200 hover:shadow-xl hover:-translate-y-1 transition-all active:scale-95"
                    >
                        Search Journeys
                    </button>
                </form>

                <div className="mt-8 flex flex-wrap justify-center gap-6 opacity-60">
                    <div className="flex items-center gap-2 text-sm font-medium">
                        <div className="w-1.5 h-1.5 bg-green-500 rounded-full" /> 200+ Active Routes
                    </div>
                    <div className="flex items-center gap-2 text-sm font-medium">
                        <div className="w-1.5 h-1.5 bg-blue-500 rounded-full" /> Instant Confirmation
                    </div>
                    <div className="flex items-center gap-2 text-sm font-medium">
                        <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full" /> Verified Operators
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Home;
