import { createContext, useContext, useState, useCallback } from 'react';

const BookingModalContext = createContext(null);

export function BookingModalProvider({ children }) {
  const [selectedService, setSelectedService] = useState(null);
  const [isOpen, setIsOpen] = useState(false);

  const openBookingModal = useCallback((serviceInfo = null) => {
    setSelectedService(serviceInfo);
    setIsOpen(true);
  }, []);

  const closeBookingModal = useCallback(() => {
    setIsOpen(false);
  }, []);

  return (
    <BookingModalContext.Provider
      value={{ isOpen, selectedService, openBookingModal, closeBookingModal }}
    >
      {children}
    </BookingModalContext.Provider>
  );
}

export function useBookingModal() {
  const ctx = useContext(BookingModalContext);
  if (!ctx) {
    throw new Error('useBookingModal must be used inside BookingModalProvider');
  }
  return ctx;
}
