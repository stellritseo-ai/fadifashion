import { Link } from 'react-router-dom';

export function isInternalPath(url) {
  if (!url || typeof url !== 'string') return false;
  return url.startsWith('/') && !url.startsWith('//');
}

export default function SmartLink({ link, href, className, style, children, onClick, ...rest }) {
  const url = typeof link === 'string' ? link : link?.url || href || '';
  const isExternal = Boolean(typeof link === 'object' && link?.is_external);
  const nofollow = Boolean(typeof link === 'object' && link?.nofollow);

  if (!url) {
    return (
      <span className={className} style={style} onClick={onClick} {...rest}>
        {children}
      </span>
    );
  }

  if (isInternalPath(url)) {
    return (
      <Link to={url} className={className} style={style} onClick={onClick} {...rest}>
        {children}
      </Link>
    );
  }

  const externalHttp = url.startsWith('http://') || url.startsWith('https://');
  const openInNewTab = isExternal || (externalHttp && !url.startsWith('tel:') && !url.startsWith('mailto:'));
  const relParts = [];
  if (openInNewTab) relParts.push('noopener', 'noreferrer');
  if (nofollow) relParts.push('nofollow');

  return (
    <a
      href={url}
      className={className}
      style={style}
      target={openInNewTab ? '_blank' : undefined}
      rel={relParts.length ? relParts.join(' ') : undefined}
      onClick={onClick}
      {...rest}
    >
      {children}
    </a>
  );
}
