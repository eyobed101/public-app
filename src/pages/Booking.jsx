import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'sonner';

const Booking = () => {
    const { scheduleId } = useParams();
    const navigate = useNavigate();
    const [seats, setSeats] = useState([]);
    const [unavailable, setUnavailable] = useState([]);
    const [selected, setSelected] = useState([]);
    const [loading, setLoading] = useState(true);
    const [busInfo, setBusInfo] = useState(null);
    const [paymentMethod, setPaymentMethod] = useState('manual'); // 'manual' or 'chapa'

    useEffect(() => {
        const fetchDetails = async () => {
            try {
                // Fetch Schedule Details (Price, Bus Info)
                const schedRes = await axios.get(`http://localhost:3000/api/public/schedule/${scheduleId}`);
                setBusInfo(schedRes.data);

                // Assuming seats are derived from bus model or fixed for now
                setSeats(Array.from({ length: schedRes.data.number_of_seats || 44 }, (_, i) => i + 1));

                const response = await axios.get(`http://localhost:3000/api/public/seats/${scheduleId}`);
                setUnavailable(response.data.unavailableSeats);
            } catch (error) {
                console.error('Error fetching details:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchDetails();
    }, [scheduleId]);

    const toggleSeat = (seatNum) => {
        if (unavailable.includes(seatNum)) return;
        if (selected.includes(seatNum)) {
            setSelected(selected.filter(s => s !== seatNum));
        } else {
            setSelected([...selected, seatNum]);
        }
    };

    const handleReserve = async () => {
        const token = localStorage.getItem('token');
        const passengerData = localStorage.getItem('passenger');

        if (!token || !passengerData) {
            toast.error('Please login to reserve your seat.');
            navigate('/login');
            return;
        }

        const passenger = JSON.parse(passengerData);

        if (selected.length === 0) return toast.error('Please select at least one seat');

        try {
            // 1. Create Booking
            const res = await axios.post('http://localhost:3000/api/booking', {
                passengerId: passenger.id,
                scheduleId,
                seats: selected,
                totalAmount: selected.length * (busInfo?.price || 100)
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (paymentMethod === 'manual') {
                toast.success('Successfully reserved! Please share payment proof.');
                navigate(`/payment-proof/${res.data.bookingId}`);
            } else if (paymentMethod === 'chapa') {
                // 2. Initialize Chapa Payment
                const totalAmount = selected.length * (busInfo?.price || 100);
                const tx_ref = `TRIP-${res.data.bookingId}-${Date.now()}`;

                try {
                    const paymentPayload = {
                        amount: totalAmount,
                        email: passenger.email || 'no-email@tripways.com',
                        first_name: passenger.first_name || 'Passenger',
                        last_name: passenger.last_name || 'Name',
                        phone_number: passenger.phone_number || '0900000000',
                        tx_ref: tx_ref,
                        return_url: `http://localhost:5173/payment/callback?bookingId=${res.data.bookingId}`, // Frontend return URL
                    };

                    // Add subaccount if available for split payment
                    if (busInfo?.chapa_subaccount_id) {
                        paymentPayload.subaccounts = [
                            {
                                id: busInfo.chapa_subaccount_id,
                            }
                        ];
                    }

                    const chapaRes = await axios.post('http://localhost:3000/api/chapa/initialize', paymentPayload, {
                        headers: { Authorization: `Bearer ${token}` }
                    });

                    if (chapaRes.data.status === 'success') {
                        localStorage.setItem('pending_tx_ref', tx_ref);
                        window.location.href = chapaRes.data.checkout_url;
                    } else {
                        toast.error('Failed to initialize payment');
                    }
                } catch (chapaError) {
                    console.error('Chapa Error:', chapaError);
                    toast.error('Payment initialization failed. Booking saved as pending.');
                    // Fallback to manual proof or bookings list?
                    navigate(`/payment-proof/${res.data.bookingId}`);
                }
            }

        } catch (error) {
            console.error('Booking failed:', error);
            toast.error('Reservation failed. Please try again.');
        }
    };

    if (loading) return <div className="py-20 text-center font-bold text-blue-gray-400">Preparing seating map...</div>;

    // Seating logic: 4 columns (2 left, Aisle, 2 right)
    const rows = [];
    for (let i = 0; i < seats.length; i += 4) {
        rows.push(seats.slice(i, i + 4));
    }

    return (
        <div className="max-w-4xl mx-auto py-12 px-6 flex flex-col items-center">
            <div className="mb-12 text-center">
                <h2 className="text-3xl font-extrabold text-blue-gray-900">Select Your Preferred Seats</h2>
                <p className="text-blue-gray-500 mt-2 font-medium italic">Tap on the available seats to choose your spot</p>
            </div>

            <div className="flex flex-col md:flex-row gap-12 items-start justify-center w-full">
                {/* Bus Interior Mockup */}
                <div className="bg-blue-gray-50 p-8 rounded-[4rem] border-[12px] border-blue-gray-200 shadow-inner relative max-w-[340px] w-full">
                    {/* Windshield */}
                    <div className="h-12 bg-blue-gray-200/50 rounded-t-[3rem] border-b-4 border-blue-gray-300 flex items-center justify-center mb-10 overflow-hidden">
                        <div className="w-2/3 h-1 bg-white/30 rounded-full blur-sm" />
                    </div>

                    {/* Driver Seat */}
                    <div className="flex justify-start mb-8 pl-4">
                        <div className="w-12 h-12 bg-blue-gray-400 rounded-lg flex items-center justify-center shadow-lg border-2 border-blue-gray-500">
                            <div className="w-8 h-8 rounded-full border-4 border-blue-gray-300" />
                        </div>
                    </div>

                    {/* Passenger Seats */}
                    <div className="space-y-4">
                        {rows.map((row, rowIndex) => (
                            <div key={`row-${rowIndex}`} className="grid grid-cols-5 gap-2 items-center">
                                {/* Left Side */}
                                <Seat seat={row[0]} isTaken={unavailable.includes(row[0])} isSelected={selected.includes(row[0])} onToggle={() => toggleSeat(row[0])} />
                                <Seat seat={row[1]} isTaken={unavailable.includes(row[1])} isSelected={selected.includes(row[1])} onToggle={() => toggleSeat(row[1])} />

                                {/* Aisle */}
                                <div className="h-full flex items-center justify-center">
                                    <div className="w-1 h-6 bg-blue-gray-200/30 rounded-full" />
                                </div>

                                {/* Right Side */}
                                <Seat seat={row[2]} isTaken={unavailable.includes(row[2])} isSelected={selected.includes(row[2])} onToggle={() => toggleSeat(row[2])} />
                                <Seat seat={row[3]} isTaken={unavailable.includes(row[3])} isSelected={selected.includes(row[3])} onToggle={() => toggleSeat(row[3])} />
                            </div>
                        ))}
                    </div>

                    {/* Back Engine / Tail */}
                    <div className="mt-12 h-6 bg-blue-gray-200/50 rounded-b-[2rem]" />
                </div>

                {/* Legend & Summary */}
                <div className="flex-1 bg-white p-8 rounded-3xl border border-blue-gray-100 shadow-sm w-full">
                    <h3 className="text-xl font-bold text-blue-gray-900 mb-6">Booking Summary</h3>

                    <div className="space-y-4 mb-8">
                        <LegendItem color="bg-blue-gray-100" label="Available" />
                        <LegendItem color="bg-blue-600" label="Selected" />
                        <LegendItem color="bg-blue-gray-300" label="Sold Out" opacity="opacity-40" />
                    </div>

                    <div className="bg-blue-50 p-6 rounded-2xl mb-8 border border-blue-100">
                        <div className="flex justify-between items-center mb-2">
                            <span className="text-blue-gray-600 font-medium">Route:</span>
                            <span className="text-blue-900 font-bold">{busInfo?.source_name} → {busInfo?.destination_name}</span>
                        </div>
                        <div className="flex justify-between items-center mb-2">
                            <span className="text-blue-gray-600 font-medium">Seats Selected:</span>
                            <span className="text-blue-900 font-bold">{selected.length || 'None'}</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-blue-gray-600 font-medium">Seat Numbers:</span>
                            <span className="text-blue-900 font-bold">{selected.sort((a, b) => a - b).join(', ') || '-'}</span>
                        </div>
                        <div className="h-[1px] bg-blue-100 my-4" />
                        <div className="flex justify-between items-center font-black">
                            <span className="text-blue-gray-800 text-lg uppercase tracking-wider">Total</span>
                            <span className="text-2xl text-blue-600">{selected.length * (busInfo?.price || 0)} ETB</span>
                        </div>
                    </div>

                    <div className="mb-8">
                        <h4 className="text-blue-gray-900 font-bold mb-3">Payment Method</h4>
                        <div className="flex gap-4">
                            <label className={`flex-1 p-4 border rounded-xl cursor-pointer transition-all ${paymentMethod === 'manual' ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-200' : 'border-gray-200 hover:border-blue-300'}`}>
                                <div className="flex items-center gap-2 mb-2">
                                    <input
                                        type="radio"
                                        name="payment"
                                        value="manual"
                                        checked={paymentMethod === 'manual'}
                                        onChange={() => setPaymentMethod('manual')}
                                        className="w-4 h-4 text-blue-600"
                                    />
                                    <span className="font-bold text-gray-800">Manual Transfer</span>
                                </div>
                                <p className="text-xs text-gray-500 ml-6">Upload receipt manually</p>
                            </label>

                            <label className={`flex-1 p-4 border rounded-xl cursor-pointer transition-all ${paymentMethod === 'chapa' ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-200' : 'border-gray-200 hover:border-blue-300'}`}>
                                <div className="flex items-center gap-2 mb-2">
                                    <input
                                        type="radio"
                                        name="payment"
                                        value="chapa"
                                        checked={paymentMethod === 'chapa'}
                                        onChange={() => setPaymentMethod('chapa')}
                                        className="w-4 h-4 text-blue-600"
                                    />
                                    <span className="font-bold text-gray-800">Online Payment</span>
                                </div>
                                <p className="text-xs text-gray-500 ml-6">Pay via Chapa</p>
                            </label>
                        </div>
                    </div>

                    <button
                        onClick={handleReserve}
                        disabled={selected.length === 0}
                        className={`w-full py-4 rounded-2xl font-black text-lg transition-all shadow-lg active:scale-95 ${selected.length > 0
                            ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-blue-200'
                            : 'bg-blue-gray-100 text-blue-gray-300 cursor-not-allowed'
                            }`}
                    >
                        {paymentMethod === 'chapa' ? 'Pay & Reserve' : 'Review & Reserve'}
                    </button>
                    <p className="mt-4 text-center text-xs text-blue-gray-400 font-bold uppercase tracking-widest">
                        Secure SSL Protection Applied
                    </p>
                </div>
            </div>
        </div>
    );
};

const Seat = ({ seat, isTaken, isSelected, onToggle }) => {
    if (!seat) return <div className="w-10 h-10" />;

    let baseClass = "w-10 h-10 rounded-xl flex items-center justify-center font-bold text-xs transition-all border-2";
    let stateClass = "bg-white border-blue-gray-100 text-blue-gray-400 hover:border-blue-400 hover:text-blue-600 cursor-pointer shadow-sm";

    if (isTaken) {
        stateClass = "bg-blue-gray-200 border-blue-gray-300 text-blue-gray-400 cursor-not-allowed opacity-40";
    } else if (isSelected) {
        stateClass = "bg-blue-600 border-blue-700 text-white shadow-md shadow-blue-200 scale-110 z-10 cursor-pointer";
    }

    return (
        <div onClick={onToggle} className={`${baseClass} ${stateClass}`}>
            {seat}
        </div>
    );
};

const LegendItem = ({ color, label, opacity = "" }) => (
    <div className={`flex items-center gap-3 ${opacity}`}>
        <div className={`w-5 h-5 rounded-md ${color} border border-black/5`} />
        <span className="text-sm font-bold text-blue-gray-600 uppercase tracking-widest">{label}</span>
    </div>
);

export default Booking;
