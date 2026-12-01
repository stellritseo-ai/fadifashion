import ElementorRenderer from './ElementorRenderer';
import footerData from '../data/footer.json';

export default function SiteFooter() {
  return (
    <footer className="ekit-template-content-markup ekit-template-content-footer ekit-template-content-theme-support">
      <div
        data-elementor-type="wp-post"
        data-elementor-id="172"
        className="elementor elementor-172"
      >
        <ElementorRenderer nodes={footerData} />
      </div>
    </footer>
  );
}
