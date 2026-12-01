import { useState, useEffect } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { SITE_CONFIG } from '../../data/siteConfig';

export default function NavMenu({ settings }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen]);

  const logoUrl = settings?.elementskit_nav_menu_logo?.url || SITE_CONFIG.logo;
  const hamburgerIcon = settings?.elementskit_hamburger_icon?.value || 'icon icon-menu-9';

  return (
    <nav
      className="ekit-wid-con ekit_menu_responsive_tablet"
      aria-label="Primary Navigation"
      data-responsive-breakpoint="1024"
    >
      <button
        type="button"
        className="elementskit-menu-hamburger elementskit-menu-toggler"
        aria-label="Toggle navigation menu"
        aria-expanded={mobileOpen}
        onClick={() => setMobileOpen((prev) => !prev)}
      >
        {hamburgerIcon ? (
          <i aria-hidden="true" className={`ekit-menu-icon ${hamburgerIcon}`} />
        ) : (
          <>
            <span className="elementskit-menu-hamburger-icon" />
            <span className="elementskit-menu-hamburger-icon" />
            <span className="elementskit-menu-hamburger-icon" />
          </>
        )}
      </button>

      <div
        id="ekit-megamenu-header-menu"
        className={`elementskit-menu-container elementskit-menu-offcanvas-elements elementskit-navbar-nav-default ekit-nav-menu-one-page-no ekit-nav-dropdown-hover${
          mobileOpen ? ' active' : ''
        }`}
      >
        <ul
          id="menu-header-menu"
          className="elementskit-navbar-nav elementskit-menu-po-center submenu-click-on-icon"
        >
          {SITE_CONFIG.navMenuItems.map((item) => {
            if (item.external) {
              return (
                <li
                  key={item.id}
                  id={`menu-item-${item.id}`}
                  className="menu-item menu-item-type-custom menu-item-object-custom nav-item elementskit-mobile-builder-content"
                >
                  <a
                    href={item.to}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ekit-menu-nav-link"
                    onClick={() => setMobileOpen(false)}
                  >
                    {item.label}
                  </a>
                </li>
              );
            }

            const isHome = item.to === '/';
            const isActive = isHome
              ? location.pathname === '/' || location.pathname === '/home'
              : location.pathname === item.to;

            return (
              <li
                key={item.id}
                id={`menu-item-${item.id}`}
                className={`menu-item menu-item-type-post_type menu-item-object-page nav-item elementskit-mobile-builder-content${
                  isActive ? ' current-menu-item active' : ''
                }`}
              >
                <NavLink
                  to={item.to}
                  end={isHome}
                  className={({ isActive: linkActive }) =>
                    `ekit-menu-nav-link${linkActive || isActive ? ' active' : ''}`
                  }
                  onClick={() => setMobileOpen(false)}
                >
                  {item.label}
                </NavLink>
              </li>
            );
          })}
        </ul>

        <div className="elementskit-nav-identity-panel">
          <Link
            className="elementskit-nav-logo"
            to="/"
            onClick={() => setMobileOpen(false)}
          >
            <img src={logoUrl} alt={SITE_CONFIG.name} />
          </Link>
          <button
            type="button"
            className="elementskit-menu-close elementskit-menu-toggler"
            aria-label="Close navigation menu"
            onClick={() => setMobileOpen(false)}
          >
            ✕
          </button>
        </div>
      </div>

      <div
        className={`elementskit-menu-overlay elementskit-menu-offcanvas-elements elementskit-menu-toggler ekit-nav-menu--overlay${
          mobileOpen ? ' active' : ''
        }`}
        onClick={() => setMobileOpen(false)}
      />
    </nav>
  );
}
