import { useState, useEffect, useRef, useMemo } from 'react';

function buildJustifiedRows(images, containerWidth, targetRowHeight = 200, gap = 10) {
  if (!containerWidth || !images.length) return [];
  const rows = [];
  let currentRow = [];
  let aspectSum = 0;

  images.forEach((img, index) => {
    const w = img.width || 800;
    const h = img.height || 800;
    const ratio = w / h;
    currentRow.push({ ...img, index, ratio });
    aspectSum += ratio;

    const totalGap = (currentRow.length - 1) * gap;
    const rowWidthAtTarget = aspectSum * targetRowHeight + totalGap;

    if (rowWidthAtTarget >= containerWidth) {
      const exactHeight = (containerWidth - totalGap) / aspectSum;
      rows.push({
        height: exactHeight,
        items: currentRow.map((item) => ({
          ...item,
          displayWidth: item.ratio * exactHeight,
        })),
      });
      currentRow = [];
      aspectSum = 0;
    }
  });

  if (currentRow.length > 0) {
    const totalGap = (currentRow.length - 1) * gap;
    const naturalWidth = aspectSum * targetRowHeight + totalGap;
    const height =
      naturalWidth > containerWidth
        ? (containerWidth - totalGap) / aspectSum
        : Math.min(targetRowHeight, 240);
    rows.push({
      height,
      items: currentRow.map((item) => ({
        ...item,
        displayWidth: item.ratio * height,
      })),
    });
  }

  return rows;
}

export default function JustifiedGallery({ settings }) {
  const images = settings?.gallery || [];
  const containerRef = useRef(null);
  const dialogRef = useRef(null);
  const pressedOutsideRef = useRef(false);
  const [containerWidth, setContainerWidth] = useState(1140);
  const [activeIndex, setActiveIndex] = useState(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const updateWidth = () => {
      const w = el.getBoundingClientRect().width;
      if (w > 0) setContainerWidth(w);
    };
    updateWidth();
    const observer = new ResizeObserver(updateWidth);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const targetRowHeight = containerWidth < 600 ? 150 : 200;
  const gap = 10;

  const rows = useMemo(
    () => buildJustifiedRows(images, containerWidth, targetRowHeight, gap),
    [images, containerWidth, targetRowHeight]
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (activeIndex !== null) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [activeIndex]);

  useEffect(() => {
    if (activeIndex === null) return;
    const handleKey = (e) => {
      if (e.key === 'ArrowRight') {
        setActiveIndex((prev) => (prev === null ? null : (prev + 1) % images.length));
      } else if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + images.length) % images.length
        );
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeIndex, images.length]);

  const isOutsideDialog = (e, dialog) => {
    const r = dialog.getBoundingClientRect();
    return (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    );
  };

  if (!images.length) return null;

  const activeImage = activeIndex !== null ? images[activeIndex] : null;

  return (
    <>
      <div
        ref={containerRef}
        className="elementor-gallery__container e-gallery-container fadi-justified-gallery"
      >
        {rows.map((row, rowIdx) => (
          <div key={rowIdx} className="fadi-justified-row" style={{ height: `${row.height}px` }}>
            {row.items.map((item) => (
              <button
                key={`${item.id || item.index}-${item.index}`}
                type="button"
                className="e-gallery-item elementor-gallery-item fadi-justified-item"
                style={{ width: `${item.displayWidth}px`, height: `${row.height}px` }}
                onClick={() => setActiveIndex(item.index)}
                aria-label={`View gallery photo ${item.index + 1} of ${images.length}`}
              >
                <img
                  src={item.url}
                  alt={item.alt || `Fadi Fashion Hair Braiding Gallery ${item.index + 1}`}
                  loading="lazy"
                />
                <span className="elementor-gallery-item__overlay" aria-hidden="true" />
              </button>
            ))}
          </div>
        ))}
      </div>

      <dialog
        ref={dialogRef}
        className="fadi-lightbox"
        aria-label="Gallery image viewer"
        {...{ closedby: 'any' }}
        onClose={() => setActiveIndex(null)}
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
            setActiveIndex(null);
          }
          pressedOutsideRef.current = false;
        }}
      >
        {activeImage && (
          <div className="fadi-lightbox-content">
            <span className="fadi-lightbox-counter">
              {activeIndex + 1} / {images.length}
            </span>
            <button
              type="button"
              className="fadi-lightbox-btn fadi-lightbox-close"
              aria-label="Close gallery viewer"
              autoFocus
              onClick={() => setActiveIndex(null)}
            >
              ✕
            </button>
            {images.length > 1 && (
              <>
                <button
                  type="button"
                  className="fadi-lightbox-btn fadi-lightbox-prev"
                  aria-label="Previous image"
                  onClick={() =>
                    setActiveIndex((prev) => (prev - 1 + images.length) % images.length)
                  }
                >
                  ‹
                </button>
                <button
                  type="button"
                  className="fadi-lightbox-btn fadi-lightbox-next"
                  aria-label="Next image"
                  onClick={() => setActiveIndex((prev) => (prev + 1) % images.length)}
                >
                  ›
                </button>
              </>
            )}
            <img
              src={activeImage.url}
              alt={activeImage.alt || `Gallery photo ${activeIndex + 1}`}
              className="fadi-lightbox-img"
            />
          </div>
        )}
      </dialog>
    </>
  );
}
