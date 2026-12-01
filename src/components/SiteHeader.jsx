import ElementorRenderer from './ElementorRenderer';
import headerData from '../data/header.json';

export default function SiteHeader() {
  return (
    <header className="ekit-template-content-markup ekit-template-content-header ekit-template-content-theme-support">
      <div
        data-elementor-type="wp-post"
        data-elementor-id="12"
        className="elementor elementor-12"
      >
        <ElementorRenderer nodes={headerData} />
      </div>
    </header>
  );
}
