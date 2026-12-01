import NavMenu from './widgets/NavMenu';
import LanguageSwitcher from './widgets/LanguageSwitcher';
import SocialMedia from './widgets/SocialMedia';
import FlipBox from './widgets/FlipBox';
import ImageCarousel from './widgets/ImageCarousel';
import NestedCarousel from './widgets/NestedCarousel';
import JustifiedGallery from './widgets/JustifiedGallery';
import ContactForm from './widgets/ContactForm';
import ContactInquiry from './widgets/ContactInquiry';
import {
  HeadingWidget,
  TextEditorWidget,
  ButtonWidget,
  ImageWidget,
  SiteLogoWidget,
  ImageBoxWidget,
  IconListWidget,
  IconBoxWidget,
  VideoWidget,
  GoogleMapWidget,
  SiteTitleWidget,
  PageTitleWidget,
  CopyrightWidget,
} from './widgets/BasicWidgets';

function getWidgetExtraClasses(widgetType, settings) {
  const classes = [];

  if (settings._css_classes) classes.push(settings._css_classes);

  if (widgetType === 'flip-box') {
    classes.push(`elementor-flip-box--effect-${settings.flip_effect || 'flip'}`);
    classes.push(`elementor-flip-box--direction-${settings.flip_direction || 'up'}`);
    if (settings.flip_3d) classes.push(settings.flip_3d);
  } else if (widgetType === 'icon-list') {
    classes.push(`elementor-icon-list--layout-${settings.view || 'traditional'}`);
    classes.push(`elementor-list-item-link-${settings.link_click || 'full_width'}`);
    if (settings.icon_align) classes.push(`elementor-align-${settings.icon_align}`);
    if (settings.icon_align_tablet) classes.push(`elementor-tablet-align-${settings.icon_align_tablet}`);
    if (settings.icon_align_mobile) classes.push(`elementor-mobile-align-${settings.icon_align_mobile}`);
  } else if (widgetType === 'image-box') {
    if (settings.position) classes.push(`elementor-position-${settings.position}`);
    if (settings.content_vertical_alignment) {
      classes.push(`elementor-vertical-align-${settings.content_vertical_alignment}`);
    }
  } else if (widgetType === 'icon-box') {
    classes.push(`elementor-view-${settings.view || 'default'}`);
    if (settings.shape) classes.push(`elementor-shape-${settings.shape}`);
    if (settings.position) classes.push(`elementor-position-${settings.position}`);
    if (settings.position_mobile) classes.push(`elementor-mobile-position-${settings.position_mobile}`);
    if (settings.content_vertical_alignment) {
      classes.push(`elementor-vertical-align-${settings.content_vertical_alignment}`);
    }
  } else if (widgetType === 'button') {
    if (settings.align) classes.push(`elementor-align-${settings.align}`);
    if (settings.align_tablet) classes.push(`elementor-tablet-align-${settings.align_tablet}`);
    if (settings.align_mobile) classes.push(`elementor-mobile-align-${settings.align_mobile}`);
  } else if (widgetType === 'video') {
    classes.push(`elementor-aspect-ratio-${settings.aspect_ratio || '169'}`);
  } else if (widgetType === 'form') {
    classes.push('elementor-button-align-stretch');
  } else if (widgetType === 'nested-carousel') {
    classes.push('elementor-widget-n-carousel', 'e-widget-swiper');
  } else if (widgetType === 'image-carousel') {
    classes.push('e-widget-swiper');
  }

  return classes.filter(Boolean).join(' ');
}

function renderWidgetBody(node, pageTitle, renderElement) {
  const { widgetType, settings = {} } = node;

  switch (widgetType) {
    case 'heading':
      return <HeadingWidget settings={settings} />;
    case 'text-editor':
      return <TextEditorWidget settings={settings} />;
    case 'button':
      return <ButtonWidget settings={settings} />;
    case 'image':
      return <ImageWidget settings={settings} />;
    case 'theme-site-logo':
      return <SiteLogoWidget />;
    case 'image-box':
      return <ImageBoxWidget settings={settings} />;
    case 'icon-list':
      return <IconListWidget settings={settings} />;
    case 'icon-box':
      return <IconBoxWidget settings={settings} />;
    case 'video':
      return <VideoWidget settings={settings} />;
    case 'google_maps':
      return <GoogleMapWidget settings={settings} />;
    case 'ekit-nav-menu':
      return <NavMenu settings={settings} />;
    case 'elementskit-social-media':
      return <SocialMedia settings={settings} />;
    case 'html':
      if ((settings.html || '').includes('[gtranslate]')) {
        return <LanguageSwitcher />;
      }
      return <div dangerouslySetInnerHTML={{ __html: settings.html || '' }} />;
    case 'flip-box':
      return <FlipBox settings={settings} />;
    case 'image-carousel':
      return <ImageCarousel settings={settings} />;
    case 'nested-carousel':
      return <NestedCarousel node={node} renderElement={renderElement} />;
    case 'gallery':
      return <JustifiedGallery settings={settings} />;
    case 'form':
      return <ContactForm settings={settings} />;
    case 'contact-inquiry':
      return <ContactInquiry />;
    case 'hfe-site-title':
      return <SiteTitleWidget settings={settings} />;
    case 'page-title':
      return <PageTitleWidget settings={settings} pageTitle={pageTitle} />;
    case 'copyright':
      return <CopyrightWidget settings={settings} />;
    default:
      return null;
  }
}

export default function ElementorRenderer({ nodes, pageTitle }) {
  const renderElement = (node) => {
    if (!node) return null;
    const { id, elType, widgetType, settings = {}, elements = [], isInner } = node;

    if (elType === 'container') {
      const isFull = settings.content_width === 'full';
      const layoutType = settings.container_type === 'grid' ? 'e-grid' : 'e-flex';
      const widthClass = isFull ? 'e-con-full' : 'e-con-boxed';
      const depthClass = isInner ? 'e-child' : 'e-parent';
      const extraClass = settings.css_classes || settings._css_classes || '';
      const containerClasses = [
        'elementor-element',
        `elementor-element-${id}`,
        widthClass,
        layoutType,
        'e-con',
        depthClass,
        extraClass,
      ]
        .filter(Boolean)
        .join(' ');

      const children = elements.map((child) => renderElement(child));

      return (
        <div
          key={id}
          id={settings._element_id || undefined}
          className={containerClasses}
          data-id={id}
          data-element_type="container"
        >
          {isFull ? children : <div className="e-con-inner">{children}</div>}
        </div>
      );
    }

    if (elType === 'widget') {
      const extra = getWidgetExtraClasses(widgetType, settings);
      const widgetClasses = [
        'elementor-element',
        `elementor-element-${id}`,
        'elementor-widget',
        `elementor-widget-${widgetType}`,
        extra,
      ]
        .filter(Boolean)
        .join(' ');

      return (
        <div
          key={id}
          id={settings._element_id || undefined}
          className={widgetClasses}
          data-id={id}
          data-element_type="widget"
          data-widget_type={`${widgetType}.default`}
        >
          <div className="elementor-widget-container">
            {renderWidgetBody(node, pageTitle, renderElement)}
          </div>
        </div>
      );
    }

    return null;
  };

  return <>{(nodes || []).map((node) => renderElement(node))}</>;
}
