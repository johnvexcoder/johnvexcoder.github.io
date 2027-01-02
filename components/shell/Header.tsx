"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUpRight, ChevronDown, Menu, X } from "lucide-react";
import A from "@/components/ui/A";
import BrandMark from "@/components/ui/BrandMark";
import ServiceIcon from "@/components/ui/ServiceIcon";

type Item = { id: string; name: string };

const isCurrent = (pathname: string, href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

export default function Header({ services }: { services: Item[] }) {
  const pathname = usePathname();
  const [menu, setMenu] = useState(false);
  const [panel, setPanel] = useState(false);
  const header = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const panelButton = useRef<HTMLButtonElement>(null);

  const closeAll = useCallback(() => {
    setMenu(false);
    setPanel(false);
  }, []);

  // Every navigation closes whatever was open.
  const [seenPath, setSeenPath] = useState(pathname);
  if (seenPath !== pathname) {
    setSeenPath(pathname);
    closeAll();
  }

  useEffect(() => {
    if (!menu && !panel) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      (menu ? menuButton : panelButton).current?.focus();
      closeAll();
    };
    const onPointer = (event: PointerEvent) => {
      if (!header.current?.contains(event.target as Node)) closeAll();
    };
    const onFocus = (event: FocusEvent) => {
      if (event.target instanceof Node && !header.current?.contains(event.target)) closeAll();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("focusin", onFocus);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("focusin", onFocus);
    };
  }, [menu, panel, closeAll]);

  const link = (href: string, label: string) => (
    <Link href={href} className="nav__link" aria-current={isCurrent(pathname, href) ? "page" : undefined}>
      {label}
    </Link>
  );

  const serviceLinks = (location: string) =>
    services.map((service) => (
      <li key={service.id}>
        <A href={`/services/${service.id}/`} className="menu__item" aria-current={pathname === `/services/${service.id}/` ? "page" : undefined} data-menu-location={location}>
          <ServiceIcon id={service.id} size={18} />
          <span>{service.name}</span>
        </A>
      </li>
    ));

  return (
    <header className="site-header" ref={header} data-open={menu || panel ? "" : undefined}>
      <div className="site-header__bar">
        <Link href="/" className="brand">
          <BrandMark />
          <span className="brand__word">
            J<b>0</b>hnvexcoder
          </span>
          <span className="sr-only">, home</span>
        </Link>

        <nav className="nav" aria-label="Primary">
          <ul>
            <li>{link("/", "Home")}</li>
            <li>{link("/about/", "About")}</li>
            <li className="nav__services">
              <button
                type="button"
                ref={menuButton}
                className="nav__link nav__link--button"
                aria-expanded={menu}
                aria-controls="services-menu"
                data-current={isCurrent(pathname, "/services/") ? "" : undefined}
                onClick={() => setMenu((open) => !open)}
              >
                Services
                <ChevronDown size={15} strokeWidth={2} aria-hidden="true" />
              </button>
            </li>
            <li>{link("/projects/", "Projects")}</li>
          </ul>
        </nav>

        <div className="site-header__end">
          <Link href="/contact/" className="btn btn--primary btn--small site-header__contact" aria-current={pathname === "/contact/" ? "page" : undefined}>
            Contact
          </Link>
          <button
            type="button"
            ref={panelButton}
            className="site-header__burger"
            aria-expanded={panel}
            aria-controls="mobile-menu"
            aria-label={panel ? "Close menu" : "Open menu"}
            onClick={() => setPanel((open) => !open)}
          >
            {panel ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
        </div>
      </div>

      <div className="menu" id="services-menu" hidden={!menu}>
        <div className="menu__intro">
          <p className="menu__title">Services</p>
          <p className="menu__copy">Websites, applications and the systems behind them.</p>
          <A href="/services/" className="link">
            All services
            <ArrowUpRight size={16} aria-hidden="true" />
          </A>
        </div>
        <ul className="menu__list">{serviceLinks("menu")}</ul>
      </div>

      <div className="mobile" id="mobile-menu" hidden={!panel}>
        <nav aria-label="Mobile">
          <ul className="mobile__primary">
            <li>{link("/", "Home")}</li>
            <li>{link("/about/", "About")}</li>
            <li>{link("/projects/", "Projects")}</li>
            <li>{link("/services/", "Services")}</li>
          </ul>
          <ul className="mobile__services">{serviceLinks("mobile")}</ul>
        </nav>
        <div className="mobile__end">
          <Link href="/contact/" className="btn btn--primary">
            Contact
            <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </header>
  );
}
