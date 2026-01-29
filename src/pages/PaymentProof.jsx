import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'sonner';

const PaymentProof = () => {
    const { bookingId } = useParams();
    const navigate = useNavigate();
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [loading, setLoading] = useState(false);
    const [bookingInfo, setBookingInfo] = useState(null);

    React.useEffect(() => {
        const fetchInfo = async () => {
            try {
                const res = await axios.get(`http://localhost:3000/api/public/booking-info/${bookingId}`);
                setBookingInfo(res.data);
            } catch (error) {
                console.error('Failed to fetch booking info:', error);
                toast.error('Could not load payment details.');
            }
        };
        fetchInfo();
    }, [bookingId]);

    const handleFileChange = (e) => {
        const selected = e.target.files[0];
        if (selected) {
            setFile(selected);
            setPreview(URL.createObjectURL(selected));
        }
    };


    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!file) return toast.error('Please select a screenshot');

        setLoading(true);
        const formData = new FormData();
        formData.append('screenshot', file);

        try {
            await axios.post(`http://localhost:3000/api/booking/upload-payment/${bookingId}`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            toast.success('Payment proof uploaded successfully!');
            setTimeout(() => navigate('/'), 2000);
        } catch (error) {
            console.error('Upload failed:', error);
            toast.error('Failed to upload screenshot. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto py-16 px-6">
            <div className="bg-white p-8 sm:p-12 rounded-[2.5rem] shadow-2xl border border-blue-gray-50 text-center">
                <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6 text-3xl">
                    <i className="fas fa-check-circle"></i>
                </div>

                <h2 className="text-3xl font-black text-blue-gray-900 mb-2">Reservation Secured!</h2>
                <p className="text-blue-gray-500 mb-10 font-medium italic">Please upload your payment screenshot to complete the booking.</p>

                <div className="bg-blue-50/50 p-6 rounded-3xl mb-10 text-left border border-blue-100">
                    <h4 className="text-xs font-bold text-blue-gray-400 uppercase tracking-widest mb-4">Transfer Details for {bookingInfo?.stationName || 'Station'}</h4>
                    <div className="space-y-4">
                        {bookingInfo?.banks?.length > 0 ? bookingInfo.banks.map((bank, i) => (
                            <div key={i} className="pb-3 border-b border-blue-100 last:border-0">
                                <div className="flex justify-between items-center mb-1">
                                    <span className="text-xs font-bold text-blue-600 uppercase">{bank.bank_name}</span>
                                    <span className="text-lg font-black text-blue-900 tracking-wider">
                                        {bank.account_number}
                                    </span>
                                </div>
                            </div>
                        )) : (
                            <p className="text-sm text-blue-gray-400 italic">Account details pending. Please contact station support.</p>
                        )}
                        <div className="flex justify-between pt-2">
                            <span className="text-sm font-medium text-blue-gray-600 uppercase">Amount Due:</span>
                            <span className="text-xl font-black text-blue-600">{bookingInfo?.totalAmount || '...'} ETB</span>
                        </div>
                    </div>
                </div>


                <form onSubmit={handleSubmit} className="space-y-8">
                    <div className="relative group">
                        <input
                            type="file"
                            accept="image/*"
                            onChange={handleFileChange}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                        />
                        <div className={`w-full py-10 rounded-3xl border-4 border-dashed transition-all flex flex-col items-center justify-center gap-4 ${preview ? 'border-green-200 bg-green-50/30' : 'border-blue-gray-100 bg-blue-gray-50/50 group-hover:border-blue-300 group-hover:bg-blue-50/50'
                            }`}>
                            {preview ? (
                                <img src={preview} alt="Receipt preview" className="max-h-48 rounded-xl shadow-md border border-white" />
                            ) : (
                                <>
                                    <div className="w-12 h-12 rounded-2xl bg-white shadow-sm flex items-center justify-center text-blue-gray-400">
                                        <i className="fas fa-cloud-upload-alt text-xl"></i>
                                    </div>
                                    <span className="text-sm font-bold text-blue-gray-400 uppercase tracking-widest">Click to upload screenshot</span>
                                    <span className="text-xs text-blue-gray-400">JPG, PNG up to 5MB</span>
                                </>
                            )}
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={!file || loading}
                        className={`w-full h-16 rounded-2xl font-black text-lg shadow-xl transition-all active:scale-95 flex items-center justify-center gap-3 ${!file || loading ? 'bg-blue-gray-100 text-blue-gray-300' : 'bg-blue-600 text-white hover:bg-blue-700 shadow-blue-200'
                            }`}
                    >
                        {loading ? 'Uploading...' : 'Confirm Payment'}
                        {!loading && <i className="fas fa-arrow-right"></i>}
                    </button>

                    <button
                        type="button"
                        onClick={() => navigate('/')}
                        className="text-sm font-bold text-blue-gray-400 hover:text-blue-gray-600 transition-colors uppercase tracking-widest"
                    >
                        Upload Later (Go to Home)
                    </button>
                </form>
            </div>
        </div>
    );
};

export default PaymentProof;
