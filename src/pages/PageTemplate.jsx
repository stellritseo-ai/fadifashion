import { useEffect } from 'react';
import ElementorRenderer from '../components/ElementorRenderer';
import { SITE_CONFIG } from '../data/siteConfig';

export default function PageTemplate({ postId, title, documentTitle, nodes }) {
  useEffect(() => {
    document.title = documentTitle || `${title} – ${SITE_CONFIG.name}`;
    const pageClass = `elementor-page-${postId}`;
    document.body.classList.add('elementor-page', pageClass);
    return () => {
      document.body.classList.remove(pageClass);
    };
  }, [postId, title, documentTitle]);

  return (
    <main id="content" className={`site-main page-id-${postId}`}>
      <div
        data-elementor-type="wp-page"
        data-elementor-id={postId}
        className={`elementor elementor-${postId}`}
      >
        <ElementorRenderer nodes={nodes} pageTitle={title} />
      </div>
    </main>
  );
}
