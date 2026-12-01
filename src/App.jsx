import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import LiquidGlassFilter from './components/LiquidGlassFilter';
import ScrollToTop from './components/ScrollToTop';
import SiteHeader from './components/SiteHeader';
import SiteFooter from './components/SiteFooter';
import BookingModal from './components/BookingModal';
import { BookingModalProvider } from './context/BookingModalContext';
import {
  HomePage,
  AboutPage,
  ServicesPage,
  GalleryPage,
  ReviewsPage,
  ContactPage,
  BookingPage,
  BookAnAppointmentPage,
  ViewAllServicesPage,
} from './pages';

export default function App() {
  return (
    <BrowserRouter>
      <BookingModalProvider>
      <LiquidGlassFilter />
      <ScrollToTop />
      <div className="site-wrapper">
        <SiteHeader />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/home" element={<HomePage />} />
          <Route path="/about-us" element={<AboutPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/gallery" element={<GalleryPage />} />
          <Route path="/reviews" element={<ReviewsPage />} />
          <Route path="/contact-us" element={<ContactPage />} />
          <Route path="/booking" element={<BookingPage />} />
          <Route path="/book-an-appointment" element={<BookAnAppointmentPage />} />
          <Route path="/view-all-services" element={<ViewAllServicesPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <SiteFooter />
      </div>
      <BookingModal />
      </BookingModalProvider>
    </BrowserRouter>
  );
}
