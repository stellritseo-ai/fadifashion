import { useState, useId, useRef } from 'react';
import { submitForm } from '../../lib/submitForm';

function getAutocomplete(field) {
  const id = (field.custom_id || '').toLowerCase();
  const type = field.field_type || 'text';
  if (type === 'email' || id.includes('email')) return 'email';
  if (type === 'tel' || id.includes('phone')) return 'tel';
  if (id.includes('name')) return 'name';
  return undefined;
}

export default function ContactForm({ settings }) {
  const formIdPrefix = useId();
  const fields = settings?.form_fields || [];
  const [values, setValues] = useState(() => {
    const init = {};
    fields.forEach((f) => {
      if (f.field_type === 'select' && f.field_options) {
        const opts = f.field_options
          .split('\n')
          .map((o) => o.trim())
          .filter(Boolean);
        init[f._id] = opts[0] || '';
      } else {
        init[f._id] = '';
      }
    });
    return init;
  });
  const [status, setStatus] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const honeypotRef = useRef(null);

  const handleChange = (id, val) => {
    setValues((prev) => ({ ...prev, [id]: val }));
    if (status?.type === 'error') setStatus(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.checkValidity()) {
      form.reportValidity();
      const firstInvalid = form.querySelector(':invalid');
      if (firstInvalid) firstInvalid.focus();
      setStatus({
        type: 'error',
        message: settings?.invalid_message || 'Please fill in all required fields.',
      });
      return;
    }

    setSubmitting(true);
    setStatus(null);

    const labelFor = (f) => {
      if (f.field_type === 'select') return 'Service';
      if (f.field_type === 'email') return 'Email';
      if (f.field_type === 'tel') return 'Phone';
      if (f.field_type === 'textarea') return 'Message';
      return f.field_label || f.placeholder || f.custom_id || 'Field';
    };
    const named = {};
    fields.forEach((f) => {
      named[labelFor(f)] = values[f._id] || '';
    });
    const emailField = fields.find((f) => f.field_type === 'email');
    const nameField = fields.find((f) => (f.custom_id || '').toLowerCase().includes('name'));

    submitForm('appointment', {
      visitorName: nameField ? values[nameField._id] : '',
      replyTo: emailField ? values[emailField._id] : '',
      website: honeypotRef.current?.value || '',
      fields: named,
    })
      .then(() => {
        setStatus({
          type: 'success',
          message: settings?.success_message || 'Your submission was successful.',
        });
        const reset = {};
        fields.forEach((f) => {
          if (f.field_type === 'select' && f.field_options) {
            const opts = f.field_options
              .split('\n')
              .map((o) => o.trim())
              .filter(Boolean);
            reset[f._id] = opts[0] || '';
          } else {
            reset[f._id] = '';
          }
        });
        setValues(reset);
      })
      .catch((err) =>
        setStatus({ type: 'error', message: err.message || settings?.error_message })
      )
      .finally(() => setSubmitting(false));
  };

  const showLabels = settings?.show_labels !== '';

  return (
    <form
      className="elementor-form"
      method="post"
      name={settings?.form_name || 'Appointment Form'}
      onSubmit={handleSubmit}
      noValidate
    >
      <div className="elementor-form-fields-wrapper elementor-labels-above">
        {fields.map((field) => {
          const fieldType = field.field_type || 'text';
          const inputId = `${formIdPrefix}-${field.custom_id || field._id}`;
          const colWidth = field.width || '100';
          const isRequired = field.required === 'true' || field.required === true;
          const labelText = field.field_label || field.placeholder || field.custom_id;
          const ac = getAutocomplete(field);

          return (
            <div
              key={field._id}
              className={`elementor-field-type-${fieldType} elementor-field-group elementor-column elementor-field-group-${field.custom_id} elementor-col-${colWidth}${
                isRequired ? ' elementor-field-required' : ''
              }`}
            >
              <label
                htmlFor={inputId}
                className={
                  showLabels && field.field_label
                    ? 'elementor-field-label'
                    : 'elementor-field-label elementor-screen-only'
                }
              >
                {labelText}
              </label>

              {fieldType === 'textarea' ? (
                <textarea
                  id={inputId}
                  name={field.custom_id || field._id}
                  rows={Number(field.rows) || 4}
                  placeholder={field.placeholder || ''}
                  required={isRequired}
                  value={values[field._id] || ''}
                  onChange={(e) => handleChange(field._id, e.target.value)}
                  className="elementor-field-textual elementor-field elementor-size-sm"
                />
              ) : fieldType === 'select' ? (
                <div className="elementor-field elementor-select-wrapper remove-before">
                  <div className="select-caret-down-wrapper">
                    <i aria-hidden="true" className="fas fa-caret-down" />
                  </div>
                  <select
                    id={inputId}
                    name={field.custom_id || field._id}
                    required={isRequired}
                    value={values[field._id] || ''}
                    onChange={(e) => handleChange(field._id, e.target.value)}
                    className="elementor-field-textual elementor-size-sm"
                  >
                    {(field.field_options || '')
                      .split('\n')
                      .map((opt) => opt.trim())
                      .filter(Boolean)
                      .map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                  </select>
                </div>
              ) : (
                <input
                  id={inputId}
                  name={field.custom_id || field._id}
                  type={fieldType}
                  placeholder={field.placeholder || ''}
                  required={isRequired}
                  autoComplete={ac}
                  autoCorrect={fieldType === 'email' ? 'off' : undefined}
                  autoCapitalize={fieldType === 'email' ? 'none' : undefined}
                  spellCheck={fieldType === 'email' ? false : undefined}
                  value={values[field._id] || ''}
                  onChange={(e) => handleChange(field._id, e.target.value)}
                  className="elementor-field elementor-size-sm elementor-field-textual"
                />
              )}
            </div>
          );
        })}

        <div className="fadi-hp" aria-hidden="true">
          <label>
            Website
            <input ref={honeypotRef} type="text" name="website" tabIndex={-1} autoComplete="off" />
          </label>
        </div>

        <div className="elementor-field-group elementor-column elementor-field-type-submit elementor-col-100 e-form__buttons">
          <button
            type="submit"
            disabled={submitting}
            className="elementor-button elementor-size-sm"
          >
            <span className="elementor-button-content-wrapper">
              <span className="elementor-button-text">
                {submitting ? 'Sending...' : settings?.button_text || 'Submit'}
              </span>
            </span>
          </button>
        </div>
      </div>

      {status && (
        <div
          role="status"
          aria-live="polite"
          className={`elementor-message ${
            status.type === 'success'
              ? 'elementor-message-success'
              : 'elementor-message-danger'
          }`}
        >
          {status.message}
        </div>
      )}
    </form>
  );
}
