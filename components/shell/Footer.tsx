import { ArrowUpRight } from "lucide-react";
import A from "@/components/ui/A";
import BrandMark from "@/components/ui/BrandMark";
import { services } from "@/lib/content";
import { contactChannels, site } from "@/lib/site";
import CopyrightYear from "./CopyrightYear";
import FooterActions from "./FooterActions";

const builtYear = new Date().getFullYear();

/** Decorative trace pattern along the top edge. Three signals run while the footer is on screen. */
function Circuit() {
  const traces = ["M0 46H180l22-22h150", "M1200 30H1010l-26 26H820", "M260 78h190l18-18h210l20 20h140", "M430 12h120l14 14h96"];
  return (
    <svg className="foot__circuit" viewBox="0 0 1200 90" preserveAspectRatio="xMidYMin slice" aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" strokeWidth="1">
        {traces.map((d) => (
          <path key={d} d={d} opacity=".5" />
        ))}
        {traces.slice(0, 3).map((d, index) => (
          <path key={`s${d}`} d={d} pathLength={1} className="foot__signal" data-ambient style={{ animationDelay: `${index * 2.3}s` }} />
        ))}
      </g>
      <g fill="currentColor">
        {[[352, 24], [820, 56], [838, 80], [660, 26], [430, 12], [260, 78]].map(([cx, cy]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="2.6" />
        ))}
      </g>
    </svg>
  );
}

export default function Footer() {
  return (
    <footer className="foot" data-watch>
      <Circuit />
      <div className="wrap foot__grid">
        <div className="foot__brand">
          <p className="brand brand--foot">
            <BrandMark />
            <span className="brand__word">
              J<b>0</b>hnvexcoder
            </span>
          </p>
          <p className="foot__identity">
            {site.person}. Freelance full-stack web developer in Bulacan, Philippines, building websites, applications and the Linux systems behind them.
          </p>
        </div>

        <nav aria-label="Footer">
          <h2 className="foot__title">Site</h2>
          <ul className="foot__list">
            {[["/", "Home"], ["/about/", "About"], ["/services/", "Services"], ["/projects/", "Projects"], ["/contact/", "Contact"]].map(([href, label]) => (
              <li key={href}>
                <A href={href}>{label}</A>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Services" className="foot__services">
          <h2 className="foot__title">Services</h2>
          <ul className="foot__list foot__list--two">
            {services.map((service) => (
              <li key={service.id}>
                <A href={`/services/${service.id}/`}>{service.name}</A>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="foot__title">Connect</h2>
          <ul className="foot__list">
            {contactChannels.map((channel) => (
              <li key={channel.id}>
                <a
                  href={channel.href}
                  {...(channel.id === "email" ? { "data-ev": "contact_email_click", "data-ev-location": "footer" } : { target: "_blank", rel: "noopener noreferrer", "data-ev": "contact_social_click", "data-ev-network": channel.id, "data-ev-location": "footer" })}
                >
                  {channel.label}
                  {channel.id !== "email" && <ArrowUpRight size={13} aria-hidden="true" />}
                  {channel.id !== "email" && <span className="sr-only"> (opens in a new tab)</span>}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="wrap foot__base">
        <p>
          © <CopyrightYear built={builtYear} /> {site.name}
        </p>
        <ul className="foot__utils">
          <li>
            <A href="/privacy-policy/" className="foot__util">Privacy Policy</A>
          </li>
          <li>
            <A href="/terms-and-conditions/" className="foot__util">Terms &amp; Conditions</A>
          </li>
          <FooterActions />
        </ul>
      </div>
    </footer>
  );
}
