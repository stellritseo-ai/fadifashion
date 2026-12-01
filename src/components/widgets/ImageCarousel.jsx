import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, EffectFade, Navigation, Pagination } from 'swiper/modules';

export default function ImageCarousel({ settings }) {
  const images = settings?.carousel || [];
  if (!images.length) return null;

  const isFade = settings?.effect === 'fade';
  const slidesPerView = Number(settings?.slides_to_show) || 1;
  const autoplaySpeed = Number(settings?.autoplay_speed) || 4000;
  const navigation = settings?.navigation || 'both';
  const showArrows = navigation === 'both' || navigation === 'arrows';
  const showDots = navigation === 'both' || navigation === 'dots';

  const modules = [Autoplay];
  if (isFade) modules.push(EffectFade);
  if (showArrows) modules.push(Navigation);
  if (showDots) modules.push(Pagination);

  return (
    <div className="elementor-image-carousel-wrapper">
      <Swiper
        modules={modules}
        effect={isFade ? 'fade' : 'slide'}
        fadeEffect={isFade ? { crossFade: true } : undefined}
        slidesPerView={slidesPerView}
        loop={images.length > 1}
        speed={600}
        autoplay={{
          delay: autoplaySpeed,
          disableOnInteraction: false,
          pauseOnMouseEnter: true,
        }}
        navigation={showArrows}
        pagination={showDots ? { clickable: true } : false}
        className="elementor-image-carousel"
      >
        {images.map((img, idx) => (
          <SwiperSlide key={img.id || idx}>
            <figure className="swiper-slide-inner">
              <img
                className="swiper-slide-image"
                src={img.url}
                alt={img.alt || `Fadi Fashion hair braiding style ${idx + 1}`}
                loading={idx === 0 ? 'eager' : 'lazy'}
              />
            </figure>
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
}
