import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'sonner';

const PaymentCallback = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const [verifying, setVerifying] = useState(true);
    const [status, setStatus] = useState('pending'); // pending, success, failed

    useEffect(() => {
        const verify = async () => {
            // Try to get tx_ref from URL first, then localStorage
            // Chapa might return it as 'tx_ref' or 'trx_ref' query param
            const txRefParam = searchParams.get('tx_ref') || searchParams.get('trx_ref');
            const storedTxRef = localStorage.getItem('pending_tx_ref');

            const tx_ref = txRefParam || storedTxRef;

            if (!tx_ref) {
                toast.error('Transaction reference not found');
                setStatus('failed');
                setVerifying(false);
                return;
            }

            try {
                const res = await axios.get(`http://localhost:3000/api/chapa/verify/${tx_ref}`);

                if (res.data.status === 'success') {
                    setStatus('success');
                    toast.success('Payment successful! Your ticket is confirmed.');
                    localStorage.removeItem('pending_tx_ref');
                    // Optionally redirect to My Bookings or Ticket view
                } else {
                    setStatus('failed');
                    toast.error('Payment verification failed.');
                }
            } catch (error) {
                console.error('Verification Error:', error);
                setStatus('failed');
                toast.error('Error verifying payment. Please contact support.');
            } finally {
                setVerifying(false);
            }
        };

        verify();
    }, [searchParams]);

    if (verifying) {
        return (
            <div className="min-h-[60vh] flex flex-col items-center justify-center">
                <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-blue-600 mb-4"></div>
                <h2 className="text-2xl font-bold text-gray-700">Verifying Payment...</h2>
                <p className="text-gray-500">Please wait while we confirm your transaction.</p>
            </div>
        );
    }

    if (status === 'success') {
        return (
            <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6">
                    <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                    </svg>
                </div>
                <h2 className="text-3xl font-bold text-gray-900 mb-2">Payment Successful!</h2>
                <p className="text-gray-600 mb-8 max-w-md">
                    Thank you for your payment. Your ticket has been confirmed and sent to your email.
                </p>
                <div className="flex gap-4">
                    <button
                        onClick={() => navigate('/my-bookings')}
                        className="px-6 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-colors"
                    >
                        View My Tickets
                    </button>
                    <button
                        onClick={() => navigate('/')}
                        className="px-6 py-3 bg-gray-100 text-gray-700 rounded-xl font-bold hover:bg-gray-200 transition-colors"
                    >
                        Back to Home
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center">
            <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mb-6">
                <svg className="w-10 h-10 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Payment Failed</h2>
            <p className="text-gray-600 mb-8 max-w-md">
                We couldn't verify your payment. If you were charged, please contact support with your transaction reference.
            </p>
            <button
                onClick={() => navigate('/my-bookings')}
                className="px-8 py-3 bg-gray-900 text-white rounded-xl font-bold hover:bg-gray-800 transition-colors"
            >
                Go to My Bookings
            </button>
        </div>
    );
};

export default PaymentCallback;
