import { useState, useId, useRef } from 'react';
import { submitForm } from '../../lib/submitForm';
import { SITE_CONFIG } from '../../data/siteConfig';

const TOPICS = [
  'General Question',
  'Book an Appointment',
  'Pricing & Services',
  'Hair Length / Style Advice',
  'Feedback',
];

const EMPTY = { fullName: '', email: '', phone: '', topic: TOPICS[0], message: '' };

function validate(name, value) {
  const v = (value || '').trim();
  if (name === 'fullName' && v.length < 2) return 'Please enter your full name.';
  if (name === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v))
    return 'Please enter a valid email address.';
  if (name === 'phone' && v && v.replace(/\D/g, '').length < 7)
    return 'Please enter a valid phone number.';
  if (name === 'message' && v.length < 10) return 'Please write a message (at least 10 characters).';
  return '';
}

export default function ContactInquiry() {
  const idPrefix = useId();
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(null);
  const [submitError, setSubmitError] = useState('');
  const honeypotRef = useRef(null);

  const set = (name, value) => {
    setValues((p) => ({ ...p, [name]: value }));
    if (errors[name]) setErrors((p) => ({ ...p, [name]: validate(name, value) }));
  };

  const blur = (name) => {
    setTouched((p) => ({ ...p, [name]: true }));
    setErrors((p) => ({ ...p, [name]: validate(name, values[name]) }));
  };

  const submit = (e) => {
    e.preventDefault();
    const required = ['fullName', 'email', 'phone', 'message'];
    const next = {};
    required.forEach((f) => {
      const msg = validate(f, values[f]);
      if (msg) next[f] = msg;
    });
    if (Object.keys(next).length) {
      setErrors(next);
      setTouched({ fullName: true, email: true, phone: true, message: true });
      const first = required.find((f) => next[f]);
      document.getElementById(`${idPrefix}-${first}`)?.focus();
      return;
    }
    setSubmitting(true);
    setSubmitError('');
    const data = { ...values };
    submitForm('contact', {
      visitorName: data.fullName,
      replyTo: data.email,
      website: honeypotRef.current?.value || '',
      fields: {
        'Full Name': data.fullName,
        'Email': data.email,
        'Phone': data.phone,
        'Subject': data.topic,
        'Message': data.message,
      },
    })
      .then(() => {
        setSent(data);
        setValues(EMPTY);
        setTouched({});
        setErrors({});
      })
      .catch((err) => setSubmitError(err.message))
      .finally(() => setSubmitting(false));
  };

  const field = (name) => ({
    id: `${idPrefix}-${name}`,
    name,
    value: values[name],
    onChange: (e) => set(name, e.target.value),
    onBlur: () => blur(name),
    'aria-invalid': Boolean(touched[name] && errors[name]),
    'aria-describedby': touched[name] && errors[name] ? `${idPrefix}-${name}-err` : undefined,
    className: `fadi-input${touched[name] && errors[name] ? ' is-invalid' : ''}`,
  });

  const err = (name) =>
    touched[name] && errors[name] ? (
      <span id={`${idPrefix}-${name}-err`} className="fadi-field-error">
        {errors[name]}
      </span>
    ) : null;

  return (
    <section className="fadi-contact-card" aria-labelledby={`${idPrefix}-heading`}>
      <div className="fadi-contact-intro">
        <span className="fadi-modal-eyebrow fadi-eyebrow--dark">
          <i className="fas fa-envelope" aria-hidden="true" /> Send Us a Message
        </span>
        <h2 id={`${idPrefix}-heading`} className="fadi-contact-heading">
          Have a Question? Drop Us a Line
        </h2>
        <p className="fadi-contact-sub">
          Tell us what you&apos;re looking for and Fadila&apos;s team will get back to you as soon
          as possible.
        </p>

        <ul className="fadi-contact-points">
          <li>
            <i className="fas fa-phone-alt" aria-hidden="true" />
            <span>
              <strong>Call</strong>
              <a href="tel:(346) 550-1887">(346) 550-1887</a>
            </span>
          </li>
          <li>
            <i className="icon icon-email1" aria-hidden="true" />
            <span>
              <strong>Email</strong>
              <a href={`mailto:${SITE_CONFIG.email}`}>{SITE_CONFIG.email}</a>
            </span>
          </li>
          <li>
            <i className="icon icon-clock11" aria-hidden="true" />
            <span>
              <strong>Hours</strong>
              Mon–Sat 9:30 AM – 8:30 PM
            </span>
          </li>
        </ul>
      </div>

      <div className="fadi-contact-formwrap">
        {sent ? (
          <div className="fadi-modal-success fadi-contact-success" role="status" aria-live="polite">
            <div className="fadi-modal-success-icon" aria-hidden="true">
              <i className="fas fa-check" />
            </div>
            <h3 className="fadi-modal-success-heading">Message Sent!</h3>
            <p className="fadi-modal-success-sub">
              Thank you, <strong>{sent.fullName}</strong>. We&apos;ll reply to{' '}
              <strong>{sent.email}</strong> shortly.
            </p>
            <button type="button" className="fadi-btn fadi-btn--primary" onClick={() => setSent(null)}>
              Send Another Message
            </button>
          </div>
        ) : (
          <form className="fadi-premium-form" onSubmit={submit} noValidate>
            <div className="fadi-form-grid">
              <div className="fadi-field">
                <label htmlFor={`${idPrefix}-fullName`} className="fadi-label">
                  Full Name <span className="fadi-req" aria-hidden="true">*</span>
                </label>
                <div className="fadi-input-wrap">
                  <i className="fas fa-user fadi-input-icon" aria-hidden="true" />
                  <input
                    {...field('fullName')}
                    type="text"
                    required
                    autoComplete="name"
                    placeholder="Enter your full name"
                  />
                </div>
                {err('fullName')}
              </div>

              <div className="fadi-field">
                <label htmlFor={`${idPrefix}-email`} className="fadi-label">
                  Email Address <span className="fadi-req" aria-hidden="true">*</span>
                </label>
                <div className="fadi-input-wrap">
                  <i className="icon icon-email1 fadi-input-icon" aria-hidden="true" />
                  <input
                    {...field('email')}
                    type="email"
                    required
                    autoComplete="email"
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    placeholder="you@example.com"
                  />
                </div>
                {err('email')}
              </div>

              <div className="fadi-field">
                <label htmlFor={`${idPrefix}-phone`} className="fadi-label">
                  Phone Number <span className="fadi-req" aria-hidden="true">*</span>
                </label>
                <div className="fadi-input-wrap">
                  <i className="fas fa-phone-alt fadi-input-icon" aria-hidden="true" />
                  <input
                    {...field('phone')}
                    type="tel"
                    required
                    autoComplete="tel"
                    placeholder="(612) 000-0000"
                  />
                </div>
                {err('phone')}
              </div>

              <div className="fadi-field">
                <label htmlFor={`${idPrefix}-topic`} className="fadi-label">
                  Subject
                </label>
                <div className="fadi-input-wrap fadi-select-wrap">
                  <i className="fas fa-comment-dots fadi-input-icon" aria-hidden="true" />
                  <select
                    id={`${idPrefix}-topic`}
                    name="topic"
                    value={values.topic}
                    onChange={(e) => set('topic', e.target.value)}
                    className="fadi-input fadi-select"
                  >
                    {TOPICS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                  <i className="fas fa-chevron-down fadi-select-chevron" aria-hidden="true" />
                </div>
              </div>

              <div className="fadi-field fadi-field--full">
                <label htmlFor={`${idPrefix}-message`} className="fadi-label">
                  Your Message <span className="fadi-req" aria-hidden="true">*</span>
                </label>
                <textarea
                  {...field('message')}
                  rows={5}
                  required
                  placeholder="How can we help you?"
                  className={`fadi-input fadi-textarea${
                    touched.message && errors.message ? ' is-invalid' : ''
                  }`}
                />
                {err('message')}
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

            <div className="fadi-modal-actions fadi-contact-actions">
              <button type="submit" disabled={submitting} className="fadi-btn fadi-btn--primary">
                {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
