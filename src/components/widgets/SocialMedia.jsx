import SmartLink from '../SmartLink';

const DEFAULT_ICONS = {
  facebook: 'fab fa-facebook-f',
  insta: 'fab fa-instagram',
  instagram: 'fab fa-instagram',
  google: 'fab fa-google',
  tiktok: 'fab fa-tiktok',
};

export default function SocialMedia({ settings }) {
  const items = settings?.ekit_socialmedia_add_icons || [];

  return (
    <div className="ekit-wid-con">
      <ul className="ekit_social_media">
        {items.map((item) => {
          const label = item.ekit_socialmedia_label || 'Social';
          const iconClass =
            item.ekit_socialmedia_icons?.value ||
            DEFAULT_ICONS[label.toLowerCase()] ||
            'fab fa-facebook-f';
          const url = item.ekit_socialmedia_link?.url || '#';
          const slug = label.toLowerCase().replace(/\s+/g, '-');

          return (
            <li
              key={item._id}
              className={`elementor-repeater-item-${item._id}`}
            >
              <SmartLink
                href={url}
                link={item.ekit_socialmedia_link}
                aria-label={label}
                className={slug}
              >
                <i aria-hidden="true" className={iconClass} />
              </SmartLink>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
