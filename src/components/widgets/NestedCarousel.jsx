import { useRef } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Navigation, Pagination } from 'swiper/modules';

export default function NestedCarousel({ node, renderElement }) {
  const settings = node.settings || {};
  const slides = node.elements || [];
  const prevRef = useRef(null);
  const nextRef = useRef(null);

  if (!slides.length) return null;

  const desktopSlides = Number(settings.slides_to_show) || 3;
  const tabletSlides = Number(settings.slides_to_show_tablet) || Math.min(2, desktopSlides);
  const mobileSlides = Number(settings.slides_to_show_mobile) || 1;
  const rawSpacing = settings.image_spacing_custom?.size;
  const spaceBetween =
    rawSpacing !== undefined && rawSpacing !== '' && Number.isFinite(Number(rawSpacing))
      ? Number(rawSpacing)
      : 20;
  const showPagination = settings.pagination !== '' && settings.pagination !== 'none';
  const showArrows = settings.arrows !== '' && settings.arrows !== 'no';

  return (
    <div className="e-n-carousel-wrapper" style={{ position: 'relative', width: '100%' }}>
      <Swiper
        className="e-n-carousel"
        modules={[Autoplay, Navigation, Pagination]}
        slidesPerView={mobileSlides}
        spaceBetween={spaceBetween}
        loop={slides.length > desktopSlides}
        autoplay={
          settings.autoplay === 'no'
            ? false
            : {
                delay: Number(settings.autoplay_speed) || 5000,
                disableOnInteraction: false,
                pauseOnMouseEnter: true,
              }
        }
        breakpoints={{
          768: {
            slidesPerView: tabletSlides,
            spaceBetween,
          },
          1025: {
            slidesPerView: desktopSlides,
            spaceBetween,
          },
        }}
        navigation={
          showArrows
            ? {
                prevEl: prevRef.current,
                nextEl: nextRef.current,
              }
            : false
        }
        onBeforeInit={(swiper) => {
          if (showArrows && swiper.params.navigation) {
            swiper.params.navigation.prevEl = prevRef.current;
            swiper.params.navigation.nextEl = nextRef.current;
          }
        }}
        pagination={showPagination ? { clickable: true } : false}
      >
        {slides.map((slideNode) => (
          <SwiperSlide key={slideNode.id}>
            {renderElement(slideNode)}
          </SwiperSlide>
        ))}
      </Swiper>

      {showArrows && slides.length > 1 && (
        <>
          <button
            ref={prevRef}
            type="button"
            className="elementor-swiper-button elementor-swiper-button-prev"
            aria-label="Previous slide"
          >
            <i className="fas fa-chevron-left" aria-hidden="true" />
          </button>
          <button
            ref={nextRef}
            type="button"
            className="elementor-swiper-button elementor-swiper-button-next"
            aria-label="Next slide"
          >
            <i className="fas fa-chevron-right" aria-hidden="true" />
          </button>
        </>
      )}
    </div>
  );
}
