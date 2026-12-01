import { useBookingModal } from '../../context/BookingModalContext';

export default function FlipBox({ settings }) {
  const { openBookingModal } = useBookingModal();
  const TitleTag = settings?.title_tag || 'h3';
  const DescTag = settings?.description_tag || 'div';
  const buttonSize = settings?.button_size || 'sm';

  const serviceTitle = settings?.title_text_a || settings?.title_text_b || '';
  const serviceImage =
    settings?.background_a_image?.url || settings?.background_b_image?.url || '';

  const handleBook = (e) => {
    e?.preventDefault?.();
    openBookingModal({ title: serviceTitle, image: serviceImage });
  };

  return (
    <div className="elementor-flip-box" tabIndex={0}>
      <div className="elementor-flip-box__layer elementor-flip-box__front">
        <div className="elementor-flip-box__layer__overlay">
          <div className="elementor-flip-box__layer__inner">
            {settings?.title_text_a && (
              <TitleTag className="elementor-flip-box__layer__title">
                {settings.title_text_a}
              </TitleTag>
            )}
            {settings?.description_text_a && (
              <DescTag className="elementor-flip-box__layer__description">
                {settings.description_text_a}
              </DescTag>
            )}
          </div>
        </div>
      </div>

      <div className="elementor-flip-box__layer elementor-flip-box__back">
        <div className="elementor-flip-box__layer__overlay">
          <div className="elementor-flip-box__layer__inner">
            {settings?.title_text_b && (
              <TitleTag className="elementor-flip-box__layer__title">
                {settings.title_text_b}
              </TitleTag>
            )}
            {settings?.description_text_b && (
              <DescTag className="elementor-flip-box__layer__description">
                {settings.description_text_b}
              </DescTag>
            )}
            {settings?.button_text && (
              <button
                type="button"
                className={`elementor-flip-box__button elementor-button elementor-size-${buttonSize}`}
                aria-haspopup="dialog"
                aria-label={`${settings.button_text}: ${serviceTitle}`}
                onClick={handleBook}
              >
                {settings.button_text}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
