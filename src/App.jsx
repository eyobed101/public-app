import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'sonner';
import PublicLayout from './layouts/PublicLayout';
import Home from './pages/Home';
import SearchResults from './pages/SearchResults';
import Booking from './pages/Booking';
import PaymentProof from './pages/PaymentProof';
import Login from './pages/Login';
import Register from './pages/Register';
import MyBookings from './pages/MyBookings';
import PaymentCallback from './pages/PaymentCallback';


function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-center" richColors />
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/search" element={<SearchResults />} />
          <Route path="/booking/:scheduleId" element={<Booking />} />
          <Route path="/payment-proof/:bookingId" element={<PaymentProof />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/my-bookings" element={<MyBookings />} />
          <Route path="/payment/callback" element={<PaymentCallback />} />
        </Route>

      </Routes>
    </BrowserRouter>
  );
}

export default App;
