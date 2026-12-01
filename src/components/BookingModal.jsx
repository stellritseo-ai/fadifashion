import { useEffect, useRef, useState, useId } from 'react';
import { useBookingModal } from '../context/BookingModalContext';
import { SITE_CONFIG } from '../data/siteConfig';
import { ALL_SERVICES, TIME_SLOTS, parseServiceTitle } from '../data/servicesList';
import { submitForm } from '../lib/submitForm';

function getTodayIso() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function BookingModal() {
  const { isOpen, selectedService, closeBookingModal } = useBookingModal();
  const dialogRef = useRef(null);
  const pressedOutsideRef = useRef(false);
  const firstInputRef = useRef(null);
  const honeypotRef = useRef(null);
  const idPrefix = useId();

  const initialService = selectedService?.title || ALL_SERVICES[0];
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    email: '',
    service: initialService,
    date: '',
    time: TIME_SLOTS[0],
    notes: '',
  });
  const [touched, setTouched] = useState({});
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedBooking, setSubmittedBooking] = useState(null);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setFormData((prev) => ({
        ...prev,
        service: selectedService?.title || prev.service || ALL_SERVICES[0],
      }));
      setTouched({});
      setErrors({});
      setSubmittedBooking(null);
      setSubmitError('');
    }
  }, [isOpen, selectedService]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen) {
      if (!dialog.open) {
        dialog.showModal();
      }
      requestAnimationFrame(() => {
        firstInputRef.current?.focus();
      });
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  const validateField = (name, value) => {
    const v = (value || '').trim();
    if (name === 'fullName' && v.length < 2) return 'Please enter your full name.';
    if (name === 'phone') {
      const digits = v.replace(/\D/g, '');
      if (digits.length < 7) return 'Please enter a valid phone number.';
    }
    if (name === 'email') {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return 'Please enter a valid email address.';
    }
    if (name === 'date' && !v) return 'Please choose a preferred date.';
    return '';
  };

  const handleChange = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      const msg = validateField(name, value);
      setErrors((prev) => ({ ...prev, [name]: msg }));
    }
  };

  const handleBlur = (name) => {
    setTouched((prev) => ({ ...prev, [name]: true }));
    const msg = validateField(name, formData[name]);
    setErrors((prev) => ({ ...prev, [name]: msg }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const requiredFields = ['fullName', 'phone', 'email', 'date'];
    const nextErrors = {};
    requiredFields.forEach((f) => {
      const msg = validateField(f, formData[f]);
      if (msg) nextErrors[f] = msg;
    });

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setTouched({ fullName: true, phone: true, email: true, date: true });
      const firstKey = requiredFields.find((f) => nextErrors[f]);
      const el = document.getElementById(`${idPrefix}-${firstKey}`);
      el?.focus();
      return;
    }

    setSubmitting(true);
    setSubmitError('');
    const data = { ...formData };
    submitForm('booking', {
      visitorName: data.fullName,
      replyTo: data.email,
      website: honeypotRef.current?.value || '',
      fields: {
        'Full Name': data.fullName,
        'Phone': data.phone,
        'Email': data.email,
        'Service': data.service,
        'Preferred Date': data.date,
        'Preferred Time': data.time,
        'Notes': data.notes,
      },
    })
      .then(() => setSubmittedBooking(data))
      .catch((err) => setSubmitError(err.message))
      .finally(() => setSubmitting(false));
  };

  const isOutsideDialog = (e, dialog) => {
    const r = dialog.getBoundingClientRect();
    return (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    );
  };

  const parsedService = parseServiceTitle(formData.service);
  const serviceOptions = ALL_SERVICES.includes(formData.service)
    ? ALL_SERVICES
    : [formData.service, ...ALL_SERVICES];

  return (
    <dialog
      ref={dialogRef}
      className="fadi-booking-modal"
      aria-labelledby={`${idPrefix}-title`}
      {...{ closedby: 'any' }}
      onClose={closeBookingModal}
      onPointerDown={(e) => {
        if (dialogRef.current && !('closedBy' in HTMLDialogElement.prototype)) {
          pressedOutsideRef.current = isOutsideDialog(e, dialogRef.current);
        }
      }}
      onPointerUp={(e) => {
        if (
          dialogRef.current &&
          !('closedBy' in HTMLDialogElement.prototype) &&
          pressedOutsideRef.current &&
          isOutsideDialog(e, dialogRef.current)
        ) {
          closeBookingModal();
        }
        pressedOutsideRef.current = false;
      }}
    >
      <div className="fadi-modal-shell">
        <div className="fadi-modal-header">
          <div className="fadi-modal-header-main">
            {selectedService?.image ? (
              <div className="fadi-modal-thumb">
                <img src={selectedService.image} alt={parsedService.name} />
              </div>
            ) : (
              <div className="fadi-modal-thumb fadi-modal-thumb--logo">
                <img src={SITE_CONFIG.logo} alt="Fadi Fashion" />
              </div>
            )}

            <div className="fadi-modal-title-group">
              <span className="fadi-modal-eyebrow">
                <i className="fas fa-star" aria-hidden="true" />
                Book Your Appointment
              </span>
              <h1 id={`${idPrefix}-title`} className="fadi-modal-title">
                {parsedService.name || 'Schedule Your Hair Braiding'}
              </h1>
              <div className="fadi-modal-meta">
                {parsedService.price && (
                  <span className="fadi-modal-price-pill">{parsedService.price}</span>
                )}
                <span className="fadi-modal-hours">
                  <i className="icon icon-clock11" aria-hidden="true" />
                  Mon–Sat • 9:30 AM – 8:30 PM
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            className="fadi-modal-close"
            aria-label="Close booking popup"
            onClick={closeBookingModal}
          >
            <span aria-hidden="true">✕</span>
          </button>
        </div>

        <div className="fadi-modal-body">
          {submittedBooking ? (
            <div className="fadi-modal-success" role="status" aria-live="polite">
              <div className="fadi-modal-success-icon" aria-hidden="true">
                <i className="fas fa-check" />
              </div>
              <h2 className="fadi-modal-success-heading">Appointment Request Received!</h2>
              <p className="fadi-modal-success-sub">
                Thank you, <strong>{submittedBooking.fullName}</strong>. Our stylist team at Fadi
                Fashion will confirm your appointment shortly via phone or email.
              </p>

              <div className="fadi-modal-summary">
                <div className="fadi-summary-row">
                  <span>Service</span>
                  <strong>{submittedBooking.service}</strong>
                </div>
                <div className="fadi-summary-row">
                  <span>Preferred Date &amp; Time</span>
                  <strong>
                    {submittedBooking.date} at {submittedBooking.time}
                  </strong>
                </div>
                <div className="fadi-summary-row">
                  <span>Contact</span>
                  <strong>
                    {submittedBooking.phone} • {submittedBooking.email}
                  </strong>
                </div>
                {submittedBooking.notes && (
                  <div className="fadi-summary-row">
                    <span>Notes</span>
                    <strong>{submittedBooking.notes}</strong>
                  </div>
                )}
              </div>

              <div className="fadi-modal-success-actions">
                <a
                  href={SITE_CONFIG.booksyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="fadi-btn fadi-btn--secondary"
                >
                  Book Instant Slot on Booksy
                </a>
                <button
                  type="button"
                  className="fadi-btn fadi-btn--primary"
                  onClick={closeBookingModal}
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <form className="fadi-premium-form" onSubmit={handleSubmit} noValidate>
              <div className="fadi-form-grid">
                <div className="fadi-field">
                  <label htmlFor={`${idPrefix}-fullName`} className="fadi-label">
                    Full Name <span className="fadi-req" aria-hidden="true">*</span>
                  </label>
                  <div className="fadi-input-wrap">
                    <i className="fas fa-user fadi-input-icon" aria-hidden="true" />
                    <input
                      ref={firstInputRef}
                      id={`${idPrefix}-fullName`}
                      name="fullName"
                      type="text"
                      required
                      autoComplete="name"
                      placeholder="Enter your full name"
                      value={formData.fullName}
                      onChange={(e) => handleChange('fullName', e.target.value)}
                      onBlur={() => handleBlur('fullName')}
                      aria-invalid={Boolean(touched.fullName && errors.fullName)}
                      aria-describedby={errors.fullName ? `${idPrefix}-fullName-err` : undefined}
                      className={`fadi-input${touched.fullName && errors.fullName ? ' is-invalid' : ''}`}
                    />
                  </div>
                  {touched.fullName && errors.fullName && (
                    <span id={`${idPrefix}-fullName-err`} className="fadi-field-error">
                      {errors.fullName}
                    </span>
                  )}
                </div>

                <div className="fadi-field">
                  <label htmlFor={`${idPrefix}-phone`} className="fadi-label">
                    Phone Number <span className="fadi-req" aria-hidden="true">*</span>
                  </label>
                  <div className="fadi-input-wrap">
                    <i className="fas fa-phone-alt fadi-input-icon" aria-hidden="true" />
                    <input
                      id={`${idPrefix}-phone`}
                      name="phone"
                      type="tel"
                      required
                      autoComplete="tel"
                      placeholder="(612) 000-0000"
                      value={formData.phone}
                      onChange={(e) => handleChange('phone', e.target.value)}
                      onBlur={() => handleBlur('phone')}
                      aria-invalid={Boolean(touched.phone && errors.phone)}
                      aria-describedby={errors.phone ? `${idPrefix}-phone-err` : undefined}
                      className={`fadi-input${touched.phone && errors.phone ? ' is-invalid' : ''}`}
                    />
                  </div>
                  {touched.phone && errors.phone && (
                    <span id={`${idPrefix}-phone-err`} className="fadi-field-error">
                      {errors.phone}
                    </span>
                  )}
                </div>

                <div className="fadi-field">
                  <label htmlFor={`${idPrefix}-email`} className="fadi-label">
                    Email Address <span className="fadi-req" aria-hidden="true">*</span>
                  </label>
                  <div className="fadi-input-wrap">
                    <i className="icon icon-email1 fadi-input-icon" aria-hidden="true" />
                    <input
                      id={`${idPrefix}-email`}
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      autoCorrect="off"
                      autoCapitalize="none"
                      spellCheck={false}
                      placeholder="you@example.com"
                      value={formData.email}
                      onChange={(e) => handleChange('email', e.target.value)}
                      onBlur={() => handleBlur('email')}
                      aria-invalid={Boolean(touched.email && errors.email)}
                      aria-describedby={errors.email ? `${idPrefix}-email-err` : undefined}
                      className={`fadi-input${touched.email && errors.email ? ' is-invalid' : ''}`}
                    />
                  </div>
                  {touched.email && errors.email && (
                    <span id={`${idPrefix}-email-err`} className="fadi-field-error">
                      {errors.email}
                    </span>
                  )}
                </div>

                <div className="fadi-field">
                  <label htmlFor={`${idPrefix}-service`} className="fadi-label">
                    Selected Service <span className="fadi-req" aria-hidden="true">*</span>
                  </label>
                  <div className="fadi-input-wrap fadi-select-wrap">
                    <i className="fas fa-cut fadi-input-icon" aria-hidden="true" />
                    <select
                      id={`${idPrefix}-service`}
                      name="service"
                      required
                      value={formData.service}
                      onChange={(e) => handleChange('service', e.target.value)}
                      className="fadi-input fadi-select"
                    >
                      {serviceOptions.map((srv) => (
                        <option key={srv} value={srv}>
                          {srv}
                        </option>
                      ))}
                    </select>
                    <i className="fas fa-chevron-down fadi-select-chevron" aria-hidden="true" />
                  </div>
                </div>

                <div className="fadi-field">
                  <label htmlFor={`${idPrefix}-date`} className="fadi-label">
                    Preferred Date <span className="fadi-req" aria-hidden="true">*</span>
                  </label>
                  <div className="fadi-input-wrap">
                    <i className="fas fa-calendar-alt fadi-input-icon" aria-hidden="true" />
                    <input
                      id={`${idPrefix}-date`}
                      name="date"
                      type="date"
                      required
                      min={getTodayIso()}
                      value={formData.date}
                      onChange={(e) => handleChange('date', e.target.value)}
                      onBlur={() => handleBlur('date')}
                      aria-invalid={Boolean(touched.date && errors.date)}
                      aria-describedby={errors.date ? `${idPrefix}-date-err` : undefined}
                      className={`fadi-input${touched.date && errors.date ? ' is-invalid' : ''}`}
                    />
                  </div>
                  {touched.date && errors.date && (
                    <span id={`${idPrefix}-date-err`} className="fadi-field-error">
                      {errors.date}
                    </span>
                  )}
                </div>

                <div className="fadi-field">
                  <label htmlFor={`${idPrefix}-time`} className="fadi-label">
                    Preferred Time
                  </label>
                  <div className="fadi-input-wrap fadi-select-wrap">
                    <i className="icon icon-clock11 fadi-input-icon" aria-hidden="true" />
                    <select
                      id={`${idPrefix}-time`}
                      name="time"
                      value={formData.time}
                      onChange={(e) => handleChange('time', e.target.value)}
                      className="fadi-input fadi-select"
                    >
                      {TIME_SLOTS.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                    <i className="fas fa-chevron-down fadi-select-chevron" aria-hidden="true" />
                  </div>
                </div>

                <div className="fadi-field fadi-field--full">
                  <label htmlFor={`${idPrefix}-notes`} className="fadi-label">
                    Hair Length, Color or Style Notes <span className="fadi-opt">(Optional)</span>
                  </label>
                  <textarea
                    id={`${idPrefix}-notes`}
                    name="notes"
                    rows={3}
                    placeholder="Share preferred braid size, length, color, or any special requests..."
                    value={formData.notes}
                    onChange={(e) => handleChange('notes', e.target.value)}
                    className="fadi-input fadi-textarea"
                  />
                </div>
              </div>

              <div className="fadi-hp" aria-hidden="true">
                <label>
                  Website
                  <input ref={honeypotRef} type="text" name="website" tabIndex={-1} autoComplete="off" />
                </label>
              </div>

              {submitError && (
                <div className="fadi-form-alert" role="alert">
                  {submitError}
                </div>
              )}

              <div className="fadi-modal-footer">
                <div className="fadi-modal-trust">
                  <span>
                    <i className="fas fa-map-marked-alt" aria-hidden="true" />
                    800 W 98th St, Bloomington, MN
                  </span>
                  <span>
                    <i className="fas fa-phone-alt" aria-hidden="true" />
                    <a href="tel:(612) 290-4578">(612) 290-4578</a>
                  </span>
                </div>

                <div className="fadi-modal-actions">
                  <button
                    type="button"
                    className="fadi-btn fadi-btn--ghost"
                    onClick={closeBookingModal}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="fadi-btn fadi-btn--primary"
                  >
                    {submitting ? 'Submitting...' : 'Confirm Booking Request'}
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </dialog>
  );
}
