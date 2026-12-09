import Head from "@/components/ui/Head";
import { Node, Wire } from "@/components/ui/svg";
import { profile } from "@/lib/content";

const services = ["Jellyfin", "Uptime Kuma", "MovieFlix", "Nexora Lab", "Plex", "AdGuard Home", "NFS", "LibrePhotos", "Home Assistant", "Nexora Agent"];

/** The home lab the infrastructure skills come from. A conceptual topology, not a live status view. */
export default function Homelab() {
  return (
    <section className="section section--raised" aria-labelledby="lab-title">
      <div className="wrap">
        <Head label="Home lab" title="Where the infrastructure work is practised." id="lab-title" split>
          <p>One small machine running Proxmox, three virtual machines and the services I host for myself. It is where deployment, monitoring, storage and backups are learned by doing.</p>
        </Head>
        <div className="lab">
          <figure className="lab__figure card">
            <svg className="dg" viewBox="0 0 560 424" role="img" aria-labelledby="lab-dg-t lab-dg-d" data-draw-group data-watch focusable="false">
              <title id="lab-dg-t">Home lab topology</title>
              <desc id="lab-dg-d">A Proxmox host named pve0 runs two Debian virtual machines and one Ubuntu virtual machine. Together they host ten self-hosted services, backed up to TrueNAS.</desc>
              <Wire d="M280 84V112H105V140" signal />
              <Wire d="M280 84V140" signal delay={1.1} />
              <Wire d="M280 112H455V140" signal delay={2.2} />
              <Wire d="M105 194V236" />
              <Wire d="M280 194V236" />
              <Wire d="M455 194V236" />
              <Wire d="M280 336V366" signal delay={0.6} dur={3.4} />
              <Node x={180} y={20} w={200} h={64} title="pve0" sub="Proxmox VE host" strong />
              <Node x={30} y={140} w={150} h={54} title="Debian VM" small />
              <Node x={205} y={140} w={150} h={54} title="Debian VM" small />
              <Node x={380} y={140} w={150} h={54} title="Ubuntu VM" small />
              <g data-pop className="node">
                <rect x="30" y="236" width="500" height="100" rx="12" />
                {services.map((name, index) => (
                  <g key={name} className="lab__chip">
                    <rect x={40 + (index % 5) * 97} y={250 + Math.floor(index / 5) * 40} width="91" height="30" rx="8" />
                    <text x={85.5 + (index % 5) * 97} y={269.5 + Math.floor(index / 5) * 40} textAnchor="middle">
                      {name}
                    </text>
                  </g>
                ))}
              </g>
              <Node x={195} y={366} w={170} h={44} title="TrueNAS backup" small />
            </svg>
            <figcaption>Conceptual topology. Services are shown as one shared layer, not mapped to individual virtual machines, and nothing here is a live reading.</figcaption>
          </figure>
          <dl className="lab__list">
            {profile.lab.map((item) => (
              <div key={item.id} data-reveal>
                <dt>
                  <span>{item.label}</span>
                  {item.title}
                </dt>
                <dd>{item.id === "guests" ? "Two Debian virtual machines and one Ubuntu virtual machine hosted on pve0." : item.copy}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
