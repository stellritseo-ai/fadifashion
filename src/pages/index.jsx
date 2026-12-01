import PageTemplate from './PageTemplate';
import { SITE_CONFIG } from '../data/siteConfig';
import homeData from '../data/pages/home.json';
import aboutData from '../data/pages/about-us.json';
import servicesData from '../data/pages/services.json';
import galleryData from '../data/pages/gallery.json';
import reviewsData from '../data/pages/reviews.json';
import contactData from '../data/pages/contact-us.json';
import bookingData from '../data/pages/booking.json';
import bookAppointmentData from '../data/pages/book-an-appointment.json';
import viewAllServicesData from '../data/pages/view-all-services.json';

export function HomePage() {
  return (
    <PageTemplate
      postId={27}
      title="Home"
      documentTitle={SITE_CONFIG.name}
      nodes={homeData}
    />
  );
}

export function AboutPage() {
  return <PageTemplate postId={30} title="About Us" nodes={aboutData} />;
}

export function ServicesPage() {
  return <PageTemplate postId={32} title="Services" nodes={servicesData} />;
}

export function GalleryPage() {
  return <PageTemplate postId={34} title="Gallery" nodes={galleryData} />;
}

export function ReviewsPage() {
  return <PageTemplate postId={36} title="Reviews" nodes={reviewsData} />;
}

export function ContactPage() {
  return <PageTemplate postId={40} title="Contact Us" nodes={contactData} />;
}

export function BookingPage() {
  return <PageTemplate postId={38} title="Booking" nodes={bookingData} />;
}

export function BookAnAppointmentPage() {
  return (
    <PageTemplate
      postId={42}
      title="Book An Appointment"
      nodes={bookAppointmentData}
    />
  );
}

export function ViewAllServicesPage() {
  return (
    <PageTemplate
      postId={44}
      title="View All Services"
      nodes={viewAllServicesData}
    />
  );
}
