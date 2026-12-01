import SmartLink from '../SmartLink';
import { SITE_CONFIG } from '../../data/siteConfig';

export function HeadingWidget({ settings }) {
  const Tag = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'div', 'span', 'p'].includes(
    settings?.header_size
  )
    ? settings.header_size
    : 'h2';
  const size = settings?.size || 'default';
  const title = settings?.title || '';
  const hasHtml = /<[a-z][\s\S]*>/i.test(title);
  const formattedTitle = hasHtml ? title : title.replace(/\n/g, '<br />');

  const content = (
    <Tag
      className={`elementor-heading-title elementor-size-${size}`}
      dangerouslySetInnerHTML={{ __html: formattedTitle }}
    />
  );

  if (settings?.link?.url) {
    return <SmartLink link={settings.link}>{content}</SmartLink>;
  }
  return content;
}

export function TextEditorWidget({ settings }) {
  const html = settings?.editor || '';
  return <div dangerouslySetInnerHTML={{ __html: html }} />;
}

export function ButtonWidget({ settings }) {
  const size = settings?.size || 'sm';
  const iconClass = settings?.selected_icon?.value || '';
  const iconAlign = settings?.icon_align || 'row';
  const iconPosition = iconAlign === 'right' || iconAlign === 'row-reverse' ? 'right' : 'left';
  const linkObj = settings?.link || { url: '' };

  return (
    <div className="elementor-button-wrapper">
      <SmartLink
        link={linkObj}
        className={`elementor-button elementor-button-link elementor-size-${size}`}
      >
        <span className="elementor-button-content-wrapper">
          {iconClass && iconPosition === 'left' && (
            <span className="elementor-button-icon">
              <i aria-hidden="true" className={iconClass} />
            </span>
          )}
          <span className="elementor-button-text">{settings?.text || ''}</span>
          {iconClass && iconPosition === 'right' && (
            <span className="elementor-button-icon">
              <i aria-hidden="true" className={iconClass} />
            </span>
          )}
        </span>
      </SmartLink>
    </div>
  );
}

export function ImageWidget({ settings }) {
  const img = settings?.image;
  if (!img?.url) return null;

  const imgEl = (
    <img
      src={img.url}
      alt={img.alt || ''}
      loading="lazy"
      className="attachment-full size-full"
    />
  );

  if (settings?.link_to === 'custom' && settings?.link?.url) {
    return <SmartLink link={settings.link}>{imgEl}</SmartLink>;
  }
  if (settings?.link_to === 'file') {
    return (
      <a href={img.url} target="_blank" rel="noopener noreferrer">
        {imgEl}
      </a>
    );
  }
  return imgEl;
}

export function SiteLogoWidget() {
  return (
    <SmartLink href="/">
      <img
        src={SITE_CONFIG.logo}
        alt={SITE_CONFIG.name}
        className="attachment-full size-full"
      />
    </SmartLink>
  );
}

export function ImageBoxWidget({ settings }) {
  const img = settings?.image;
  const TitleTag = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'div', 'span', 'p'].includes(
    settings?.title_size
  )
    ? settings.title_size
    : 'h3';
  const hasLink = Boolean(settings?.link?.url);

  const imgEl = img?.url ? (
    <figure className="elementor-image-box-img">
      {hasLink ? (
        <SmartLink link={settings.link} tabIndex={-1}>
          <img src={img.url} alt={img.alt || settings?.title_text || ''} loading="lazy" />
        </SmartLink>
      ) : (
        <img src={img.url} alt={img.alt || settings?.title_text || ''} loading="lazy" />
      )}
    </figure>
  ) : null;

  return (
    <div className="elementor-image-box-wrapper">
      {imgEl}
      <div className="elementor-image-box-content">
        {settings?.title_text && (
          <TitleTag className="elementor-image-box-title">
            {hasLink ? (
              <SmartLink link={settings.link}>{settings.title_text}</SmartLink>
            ) : (
              settings.title_text
            )}
          </TitleTag>
        )}
        {settings?.description_text && (
          <p className="elementor-image-box-description">{settings.description_text}</p>
        )}
      </div>
    </div>
  );
}

export function IconListWidget({ settings }) {
  const items = settings?.icon_list || [];
  const isInline = settings?.view === 'inline';

  return (
    <ul
      className={`elementor-icon-list-items${isInline ? ' elementor-inline-items' : ''}`}
    >
      {items.map((item) => {
        const iconClass = item.selected_icon?.value || '';
        const hasLink = Boolean(item.link?.url);
        const inner = (
          <>
            {iconClass && (
              <span className="elementor-icon-list-icon">
                <i aria-hidden="true" className={iconClass} />
              </span>
            )}
            <span className="elementor-icon-list-text">{item.text}</span>
          </>
        );

        return (
          <li
            key={item._id}
            className={`elementor-icon-list-item${isInline ? ' elementor-inline-item' : ''}`}
          >
            {hasLink ? <SmartLink link={item.link}>{inner}</SmartLink> : inner}
          </li>
        );
      })}
    </ul>
  );
}

export function IconBoxWidget({ settings }) {
  const iconClass = settings?.selected_icon?.value || '';
  const TitleTag = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'div', 'span', 'p'].includes(
    settings?.title_size
  )
    ? settings.title_size
    : 'h3';
  const hasLink = Boolean(settings?.link?.url);

  return (
    <div className="elementor-icon-box-wrapper">
      {iconClass && (
        <div className="elementor-icon-box-icon">
          {hasLink ? (
            <SmartLink link={settings.link} className="elementor-icon" tabIndex={-1}>
              <i aria-hidden="true" className={iconClass} />
            </SmartLink>
          ) : (
            <span className="elementor-icon">
              <i aria-hidden="true" className={iconClass} />
            </span>
          )}
        </div>
      )}
      <div className="elementor-icon-box-content">
        {settings?.title_text && (
          <TitleTag className="elementor-icon-box-title">
            {hasLink ? (
              <SmartLink link={settings.link}>{settings.title_text}</SmartLink>
            ) : (
              <span>{settings.title_text}</span>
            )}
          </TitleTag>
        )}
        {settings?.description_text && (
          <p
            className="elementor-icon-box-description"
            dangerouslySetInnerHTML={{
              __html: settings.description_text.replace(/\n/g, '<br />'),
            }}
          />
        )}
      </div>
    </div>
  );
}

export function VideoWidget({ settings }) {
  const videoUrl = settings?.hosted_url?.url || '';
  if (!videoUrl) return null;

  return (
    <div className="elementor-wrapper elementor-open-inline">
      <video
        className="elementor-video"
        src={videoUrl}
        autoPlay={settings?.autoplay === 'yes'}
        muted={settings?.mute === 'yes' || settings?.autoplay === 'yes'}
        loop={settings?.loop === 'yes'}
        playsInline
        controls={settings?.controls === 'yes'}
        controlsList="nodownload"
      />
    </div>
  );
}

export function GoogleMapWidget({ settings }) {
  const address = settings?.address || SITE_CONFIG.address;
  const zoom = settings?.zoom?.size || 15;
  const height = settings?.height?.size ? `${settings.height.size}${settings.height.unit || 'px'}` : '467px';
  const embedSrc = `https://maps.google.com/maps?q=${encodeURIComponent(
    address
  )}&t=m&z=${zoom}&output=embed&iwloc=near`;

  return (
    <div className="elementor-custom-embed">
      <iframe
        title={address}
        aria-label={address}
        src={embedSrc}
        loading="lazy"
        style={{ width: '100%', height, border: 0 }}
        allowFullScreen
      />
    </div>
  );
}

export function SiteTitleWidget({ settings }) {
  const Tag = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'div', 'span', 'p'].includes(
    settings?.heading_tag
  )
    ? settings.heading_tag
    : 'h2';
  const size = settings?.size || 'default';

  return (
    <div className="hfe-module-content hfe-heading-wrapper elementor-widget-heading">
      <SmartLink href="/">
        <Tag className={`hfe-heading elementor-heading-title elementor-size-${size}`}>
          <span className="hfe-heading-text">{SITE_CONFIG.name}</span>
        </Tag>
      </SmartLink>
    </div>
  );
}

export function PageTitleWidget({ settings, pageTitle }) {
  const Tag = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'div', 'span', 'p'].includes(
    settings?.heading_tag
  )
    ? settings.heading_tag
    : 'h2';
  const size = settings?.size || 'default';

  return (
    <div className="hfe-page-title hfe-page-title-wrapper elementor-widget-heading">
      <SmartLink href="/">
        <Tag className={`elementor-heading-title elementor-size-${size}`}>
          {pageTitle || SITE_CONFIG.name}
        </Tag>
      </SmartLink>
    </div>
  );
}

export function CopyrightWidget({ settings }) {
  const year = new Date().getFullYear();
  const raw = settings?.shortcode || '';
  const resolved = raw
    .replace(/\[hfe_current_year\]/g, String(year))
    .replace(/\[hfe_site_title\]/g, SITE_CONFIG.name);

  return (
    <div className="hfe-copyright-wrapper">
      {settings?.link?.url ? (
        <SmartLink link={settings.link}>
          <span>{resolved}</span>
        </SmartLink>
      ) : (
        <span>{resolved}</span>
      )}
    </div>
  );
}
