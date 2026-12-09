import type { CSSProperties, ReactNode } from "react";
import { Node, Wire } from "@/components/ui/svg";

/**
 * One original scene per service. Each is a schematic of the kind of work, drawn in the site's
 * circuit language. They are illustrations: no value, count or status in them is a real reading.
 */
type Spec = { title: string; desc: string; art: ReactNode };

const i = (n: number) => ({ "--i": n }) as CSSProperties;

const Frame = ({ x, y, w, h }: { x: number; y: number; w: number; h: number }) => (
  <g data-pop className="sc-frame">
    <rect x={x} y={y} width={w} height={h} rx="12" />
    <path d={`M${x} ${y + 26}H${x + w}`} />
    <circle cx={x + 16} cy={y + 13} r="3.5" />
    <circle cx={x + 29} cy={y + 13} r="3.5" />
    <circle cx={x + 42} cy={y + 13} r="3.5" />
  </g>
);

const R = ({ c, x, y, w, h, r = 3, style, ambient }: { c: string; x: number; y: number; w: number; h: number; r?: number; style?: CSSProperties; ambient?: boolean }) => (
  <rect className={c} x={x} y={y} width={w} height={h} rx={r} style={style} data-ambient={ambient ? "" : undefined} />
);

const scenes: Record<string, Spec> = {
  overview: {
    title: "How the services fit together",
    desc: "A requirement leads to one of three groups of services: websites, business systems or custom applications. Each ends with launch and care.",
    art: (
      <>
        <Wire d="M280 84V118H102V150" signal />
        <Wire d="M280 84V150" signal delay={1.1} />
        <Wire d="M280 84V118H458V150" signal delay={2.2} />
        <Wire d="M102 214V266H250V300" signal delay={1.8} />
        <Wire d="M280 214V300" signal delay={2.9} amber />
        <Wire d="M458 214V266H310V300" signal delay={0.7} />
        <Node x={180} y={24} w={200} h={60} title="What you need" strong />
        <Node x={16} y={150} w={172} h={64} title="Websites" sub="build, redesign, optimize" />
        <Node x={194} y={150} w={172} h={64} title="Business systems" sub="content, customers, bookings" />
        <Node x={372} y={150} w={172} h={64} title="Custom applications" sub="full-stack, built to fit" small />
        <Node x={180} y={300} w={200} h={60} title="Launch and care" />
      </>
    ),
  },

  "business-websites": {
    title: "A business website taking shape",
    desc: "A page is assembled from navigation, a headline, an image, three service blocks and a contact section. A highlighted route runs from the first call to action to the contact section.",
    art: (
      <>
        <Frame x={40} y={24} w={480} h={352} />
        <g data-pop>
          <R c="sc-b--hi" x={56} y={62} w={24} h={10} />
          <R c="sc-l" x={300} y={64} w={36} h={6} />
          <R c="sc-l" x={346} y={64} w={36} h={6} />
          <R c="sc-l" x={392} y={64} w={36} h={6} />
          <R c="sc-a" x={446} y={58} w={58} h={18} r={9} />
        </g>
        <g data-pop>
          <R c="sc-l--hi" x={56} y={100} w={176} h={14} r={4} />
          <R c="sc-l--hi" x={56} y={122} w={132} h={14} r={4} />
          <R c="sc-l" x={56} y={150} w={160} h={6} />
          <R c="sc-l" x={56} y={162} w={124} h={6} />
          <R c="sc-a" x={56} y={180} w={70} h={20} r={6} />
        </g>
        <g data-pop>
          <R c="sc-b" x={300} y={94} w={204} h={112} r={8} />
          <path className="sc-pic" d="M316 190l44-52 30 34 22-24 56 42Z" />
          <circle className="sc-pic" cx="470" cy="120" r="10" />
        </g>
        {[56, 210, 364].map((x) => (
          <g data-pop key={x}>
            <R c="sc-card" x={x} y={228} w={140} h={72} r={8} />
            <circle className="sc-dot" cx={x + 20} cy={250} r="7" />
            <R c="sc-l--hi" x={x + 36} y={245} w={74} h={9} />
            <R c="sc-l" x={x + 14} y={270} w={110} h={6} />
            <R c="sc-l" x={x + 14} y={282} w={84} h={6} />
          </g>
        ))}
        <g data-pop>
          <R c="sc-card" x={56} y={318} w={448} h={42} r={8} />
          <R c="sc-l--hi" x={72} y={334} w={150} h={9} />
          <R c="sc-a" x={420} y={328} w={70} h={22} r={6} />
        </g>
        <Wire d="M126 190H203V309H455V328" signal amber dur={5.2} />
      </>
    ),
  },

  "website-redesign": {
    title: "An existing site carried into a new one",
    desc: "On the left, an existing website with an uneven layout. On the right, the redesigned site. Content, URLs and forms are carried across between them.",
    art: (
      <>
        <Frame x={24} y={48} w={200} h={272} />
        <g data-pop>
          <R c="sc-old" x={38} y={88} w={120} h={12} />
          <R c="sc-old" x={38} y={108} w={172} h={44} />
          <R c="sc-old" x={38} y={160} w={80} h={62} />
          <R c="sc-old" x={126} y={160} w={84} h={28} />
          <R c="sc-old" x={126} y={196} w={60} h={26} />
          <R c="sc-old" x={38} y={232} w={172} h={8} />
          <R c="sc-old" x={38} y={248} w={140} h={8} />
          <R c="sc-old" x={38} y={264} w={160} h={8} />
          <R c="sc-old" x={38} y={284} w={90} h={20} />
        </g>
        <Frame x={336} y={48} w={200} h={272} />
        <g data-pop>
          <R c="sc-b--hi" x={350} y={86} w={22} h={8} />
          <R c="sc-l" x={474} y={87} w={22} h={6} />
          <R c="sc-l" x={502} y={87} w={22} h={6} />
          <R c="sc-l--hi" x={350} y={108} w={124} h={12} r={4} />
          <R c="sc-l--hi" x={350} y={126} w={92} h={12} r={4} />
          <R c="sc-b" x={350} y={150} w={172} h={62} r={6} />
          <R c="sc-card" x={350} y={222} w={82} h={46} r={6} />
          <R c="sc-card" x={440} y={222} w={82} h={46} r={6} />
          <R c="sc-l" x={360} y={234} w={50} h={6} />
          <R c="sc-l" x={450} y={234} w={50} h={6} />
          <R c="sc-a" x={350} y={280} w={72} h={22} r={6} />
        </g>
        <Wire d="M224 126H336" signal />
        <Wire d="M224 186H336" signal delay={1.3} />
        <Wire d="M224 246H336" signal delay={2.6} />
        <g data-pop>
          <text className="sc-t" x="280" y="116" textAnchor="middle">
            Content
          </text>
          <text className="sc-t" x="280" y="176" textAnchor="middle">
            URLs
          </text>
          <text className="sc-t" x="280" y="236" textAnchor="middle">
            Forms
          </text>
          <text className="sc-h" x="124" y="350" textAnchor="middle">
            Existing site
          </text>
          <text className="sc-h" x="436" y="350" textAnchor="middle">
            Redesigned
          </text>
        </g>
      </>
    ),
  },

  "technical-seo": {
    title: "A site being crawled and checked",
    desc: "A crawl follows links from the home page to four sections. Beside it, a list of checks is worked through: title and description, canonical URL, sitemap entry, structured data and loading.",
    art: (
      <>
        <Wire d="M52 86V142H84" signal />
        <Wire d="M52 86V202H84" signal delay={1} />
        <Wire d="M52 86V262H84" signal delay={2} />
        <Wire d="M52 86V322H84" signal delay={3} />
        <Wire d="M244 202H300" signal delay={1.6} />
        <Node x={24} y={40} w={132} h={46} title="Home page" strong small />
        {["/services/", "/projects/", "/about/", "/contact/"].map((path, n) => (
          <g data-pop className="node" key={path}>
            <rect x="84" y={120 + n * 60} width="160" height="44" rx="10" />
            <text className="sc-t sc-t--mono" x="100" y={147 + n * 60}>
              {path}
            </text>
          </g>
        ))}
        <g data-pop className="node">
          <rect x="300" y="40" width="236" height="324" rx="12" />
          <text className="sc-h" x="318" y="72">
            Checked on every page
          </text>
        </g>
        {["Title and description", "Canonical URL", "Sitemap entry", "Structured data", "Loading"].map((label, n) => (
          <g data-pop key={label}>
            <rect className="sc-box" x="318" y={94 + n * 52} width="24" height="24" rx="7" />
            <path className="sc-check" d={`M324 ${107 + n * 52}l4.5 5 8-10`} pathLength={1} style={i(n)} data-ambient />
            <text className="sc-t sc-t--lg" x="354" y={111 + n * 52}>
              {label}
            </text>
          </g>
        ))}
      </>
    ),
  },

  "cms-solutions": {
    title: "Content moving from an editor to a published page",
    desc: "An editor with title, image and body fields sends a draft to review. Once approved, the same content appears on the published page.",
    art: (
      <>
        <g data-pop className="node">
          <rect x="24" y="36" width="212" height="328" rx="12" />
          <text className="sc-h" x="40" y="66">
            Editor
          </text>
          <text className="sc-t" x="40" y="96">
            Title
          </text>
          <rect className="sc-field" x="40" y="104" width="180" height="32" rx="7" />
          <R c="sc-l--hi sc-type" x={50} y={116} w={120} h={8} ambient />
          <text className="sc-t" x="40" y="162">
            Image
          </text>
          <rect className="sc-old" x="40" y="170" width="180" height="62" rx="7" />
          <path className="sc-pic" d="M104 220l22-26 14 16 10-11 22 21Z" />
          <text className="sc-t" x="40" y="258">
            Body
          </text>
          <R c="sc-l" x={40} y={268} w={180} h={6} />
          <R c="sc-l" x={40} y={282} w={150} h={6} />
          <R c="sc-l" x={40} y={296} w={166} h={6} />
          <R c="sc-a" x={40} y={322} w={72} h={24} r={6} />
        </g>
        <Wire d="M236 200H262" signal />
        <Wire d="M354 200H380" signal delay={1.6} amber />
        <Node x={262} y={166} w={92} h={68} title="Review" sub="approve" strong small />
        <Frame x={380} y={36} w={156} h={328} />
        <g data-pop>
          <R c="sc-l--hi sc-type sc-type--late" x={394} y={80} w={112} h={10} ambient />
          <R c="sc-b" x={394} y={104} w={128} h={74} r={6} />
          <path className="sc-pic" d="M410 166l24-28 16 18 12-13 26 23Z" />
          <R c="sc-l" x={394} y={194} w={128} h={6} />
          <R c="sc-l" x={394} y={208} w={104} h={6} />
          <R c="sc-l" x={394} y={222} w={120} h={6} />
          <R c="sc-l" x={394} y={236} w={90} h={6} />
          <text className="sc-t" x="458" y="344" textAnchor="middle">
            Published page
          </text>
        </g>
      </>
    ),
  },

  "crm-development": {
    title: "A customer record with its history and pipeline",
    desc: "A contact record is linked to a history of interactions. Below, the same contact moves along a pipeline from lead to contacted, proposal and follow-up.",
    art: (
      <>
        <Wire d="M270 110H316" signal />
        <Wire d="M60 188V271" signal delay={1.4} />
        <g data-pop className="node node--strong">
          <rect x="24" y="36" width="246" height="152" rx="12" />
          <circle className="sc-dot" cx="64" cy="82" r="21" />
          <circle className="sc-face" cx="64" cy="76" r="7" />
          <path className="sc-face" d="M50 96a14 12 0 0128 0Z" />
          <R c="sc-l--hi" x={98} y={68} w={124} h={12} r={4} />
          <R c="sc-l" x={98} y={88} w={88} h={7} />
          <R c="sc-chip" x={40} y={122} w={66} h={22} r={11} />
          <R c="sc-chip" x={114} y={122} w={80} h={22} r={11} />
          <R c="sc-chip" x={202} y={122} w={52} h={22} r={11} />
          <R c="sc-l" x={40} y={160} w={150} h={7} />
        </g>
        <g data-pop className="node">
          <rect x="316" y="36" width="220" height="152" rx="12" />
          <text className="sc-h" x="334" y="64">
            History
          </text>
          <path className="wire" d="M342 90V150" />
          <circle className="sc-dot" cx="342" cy="90" r="5" />
          <circle className="sc-dot" cx="342" cy="120" r="5" />
          <circle className="sc-dot" cx="342" cy="150" r="5" />
          <R c="sc-l--hi" x={358} y={86} w={152} h={7} />
          <R c="sc-l" x={358} y={116} w={122} h={7} />
          <R c="sc-l" x={358} y={146} w={160} h={7} />
        </g>
        <g data-pop>
          <text className="sc-h" x="24" y="244">
            Pipeline
          </text>
          <path className="wire" d="M60 280H500" />
          {["Lead", "Contacted", "Proposal", "Follow-up"].map((label, n) => (
            <g key={label}>
              <circle className="sc-stop" cx={60 + n * 146.67} cy="280" r="9" />
              <text className="sc-t sc-t--lg" x={60 + n * 146.67} y="316" textAnchor="middle">
                {label}
              </text>
            </g>
          ))}
          <circle className="sc-marker" cx="60" cy="280" r="6" data-ambient />
        </g>
      </>
    ),
  },

  "admin-dashboard-development": {
    title: "An administration dashboard",
    desc: "A dashboard with a sidebar, three summary tiles, a bar chart and a table of records. Each record in the table is highlighted in turn.",
    art: (
      <>
        <Frame x={24} y={24} w={512} h={352} />
        <g data-pop>
          <path className="sc-rule" d="M134 50V376" />
          <R c="sc-l" x={40} y={72} w={70} h={8} />
          <R c="sc-b--soft" x={32} y={92} w={94} h={22} r={6} />
          <R c="sc-l--hi" x={40} y={99} w={62} h={8} />
          <R c="sc-l" x={40} y={126} w={76} h={8} />
          <R c="sc-l" x={40} y={150} w={56} h={8} />
          <R c="sc-l" x={40} y={174} w={66} h={8} />
        </g>
        {[150, 278, 406].map((x) => (
          <g data-pop key={x}>
            <R c="sc-card" x={x} y={64} w={118} h={58} r={8} />
            <R c="sc-l" x={x + 12} y={78} w={54} h={6} />
            <R c="sc-l--hi" x={x + 12} y={94} w={74} h={14} r={4} />
          </g>
        ))}
        <g data-pop>
          <R c="sc-card" x={150} y={134} w={246} h={120} r={8} />
          <path className="sc-rule" d="M164 240H382" />
          {[44, 66, 50, 82, 58, 90, 70].map((h, n) => (
            <R key={n} c="sc-bar" x={170 + n * 31} y={240 - h} w={18} h={h} r={3} style={i(n)} ambient />
          ))}
        </g>
        <g data-pop>
          <R c="sc-card" x={406} y={134} w={118} h={120} r={8} />
          {[72, 48, 86].map((w, n) => (
            <g key={n}>
              <R c="sc-l" x={418} y={150 + n * 34} w={58} h={6} />
              <R c="sc-b" x={418} y={162 + n * 34} w={94} h={6} />
              <R c="sc-b--hi" x={418} y={162 + n * 34} w={w} h={6} />
            </g>
          ))}
        </g>
        <g data-pop>
          <R c="sc-card" x={150} y={266} w={374} h={98} r={8} />
          {[0, 1, 2, 3].map((n) => (
            <g key={n}>
              <rect className="sc-step sc-step--4" x="156" y={274 + n * 21} width="362" height="19" rx="5" style={i(n)} data-first={n === 0 ? "" : undefined} data-ambient />
              <circle className="sc-dot" cx="170" cy={283.5 + n * 21} r="3.5" />
              <R c="sc-l--hi" x={184} y={280 + n * 21} w={104} h={7} />
              <R c="sc-l" x={316} y={280 + n * 21} w={70} h={7} />
              <R c="sc-l" x={414} y={280 + n * 21} w={46} h={7} />
            </g>
          ))}
        </g>
      </>
    ),
  },

  "portfolio-websites": {
    title: "A professional portfolio layout",
    desc: "A portfolio page with a profile and contact button on the left and four pieces of work on the right, each brought into focus in turn above a career timeline.",
    art: (
      <>
        <Frame x={40} y={24} w={480} h={352} />
        <g data-pop>
          <circle className="sc-dot" cx="106" cy="104" r="34" />
          <circle className="sc-face" cx="106" cy="94" r="11" />
          <path className="sc-face" d="M84 126a22 19 0 0144 0Z" />
          <R c="sc-l--hi" x={64} y={154} w={98} h={12} r={4} />
          <R c="sc-l" x={64} y={174} w={72} h={7} />
          <R c="sc-l" x={64} y={196} w={116} h={6} />
          <R c="sc-l" x={64} y={208} w={102} h={6} />
          <R c="sc-l" x={64} y={220} w={110} h={6} />
          <R c="sc-a" x={64} y={240} w={86} h={24} r={6} />
        </g>
        {[
          [212, 62],
          [366, 62],
          [212, 170],
          [366, 170],
        ].map(([x, y], n) => (
          <g data-pop key={n}>
            <R c="sc-card" x={x} y={y} w={140} h={96} r={8} />
            <R c="sc-b" x={x + 8} y={y + 8} w={124} h={56} r={5} />
            <R c="sc-l--hi" x={x + 8} y={y + 74} w={72} h={8} />
            <rect className="sc-step sc-step--4 sc-ring" x={x} y={y} width="140" height="96" rx="8" style={i(n)} data-first={n === 0 ? "" : undefined} data-ambient />
          </g>
        ))}
        <g data-pop>
          <path className="wire" d="M64 314H496" />
          {[64, 208, 352, 496].map((x, n) => (
            <g key={x}>
              <circle className={n === 3 ? "sc-stop sc-stop--on" : "sc-stop"} cx={x} cy="314" r="6" />
              <R c="sc-l" x={n === 3 ? x - 60 : x} y={330} w={60} h={6} />
              <R c="sc-l" x={n === 3 ? x - 40 : x} y={342} w={40} h={6} />
            </g>
          ))}
        </g>
      </>
    ),
  },

  "booking-systems": {
    title: "A booking request becoming a confirmed reservation",
    desc: "A date is requested on a calendar where some days are unavailable. The request is reviewed against availability and then confirmed.",
    art: (
      <>
        <g data-pop className="node">
          <rect x="24" y="36" width="300" height="328" rx="12" />
          <R c="sc-l--hi" x={40} y={56} w={96} h={11} r={4} />
          {Array.from({ length: 7 }, (_, c) => (
            <R key={c} c="sc-l" x={50 + c * 40} y={84} w={14} h={5} />
          ))}
          {Array.from({ length: 35 }, (_, n) => {
            const off = [2, 9, 10, 17, 23, 30].includes(n);
            return <R key={n} c={off ? "sc-cell sc-cell--off" : "sc-cell"} x={40 + (n % 7) * 40} y={100 + Math.floor(n / 7) * 50} w={34} h={42} r={7} />;
          })}
          <rect className="sc-step sc-step--3 sc-cell--ask" x="200" y="200" width="34" height="42" rx="7" style={i(0)} data-first="" data-ambient />
          <rect className="sc-step sc-step--3 sc-cell--hold" x="200" y="200" width="34" height="42" rx="7" style={i(1)} data-ambient />
          <g className="sc-step sc-step--3" style={i(2)} data-ambient>
            <rect className="sc-cell--done" x="200" y="200" width="34" height="42" rx="7" />
            <path className="sc-tick" d="M209 221l5.5 6 10-12" />
          </g>
        </g>
        <Wire d="M234 221H344V90H364" signal amber />
        <Wire d="M450 120V170" signal delay={1.2} />
        <Wire d="M450 230V280" signal delay={2.4} />
        <Node x={364} y={60} w={172} h={60} title="Request" sub="date and service" />
        <Node x={364} y={170} w={172} h={60} title="Review" sub="check availability" />
        <Node x={364} y={280} w={172} h={60} title="Confirmed" sub="reservation held" strong />
        {[60, 170, 280].map((y, n) => (
          <rect key={y} className="sc-step sc-step--3 sc-lit" x="364" y={y} width="172" height="60" rx="10" style={i(n)} data-ambient />
        ))}
      </>
    ),
  },

  "custom-solutions": {
    title: "The layers of a custom web application",
    desc: "An interface talks to an API that holds the business rules, which reads and writes a database. Sign-in and other systems connect at the API.",
    art: (
      <>
        <Wire d="M250 114V158" signal />
        <Wire d="M310 158V114" signal delay={1.7} />
        <Wire d="M250 242V286" signal delay={0.8} />
        <Wire d="M310 286V242" signal delay={2.5} />
        <Wire d="M130 200H166" signal delay={1.2} amber />
        <Wire d="M394 200H430" signal delay={3} />
        <Node x={166} y={30} w={228} h={84} title="Interface" sub="pages, forms and dashboards" />
        <Node x={166} y={158} w={228} h={84} title="API and rules" sub="validation, permissions" strong />
        <Node x={166} y={286} w={228} h={84} title="Database" sub="records and history" />
        <Node x={12} y={170} w={118} h={60} title="Sign-in" small />
        <Node x={430} y={170} w={118} h={60} title="Other systems" small />
      </>
    ),
  },
};

export default function ServiceScene({ id }: { id: string }) {
  const spec = scenes[id];
  if (!spec) return null;
  const uid = `scene-${id}`;
  return (
    <div className="svc-scene" data-watch data-draw-group data-draw-delay="0.1">
      <svg className="scene" viewBox="0 0 560 400" role="img" aria-labelledby={`${uid}-t ${uid}-d`}>
        <title id={`${uid}-t`}>{spec.title}</title>
        <desc id={`${uid}-d`}>{spec.desc}</desc>
        {spec.art}
      </svg>
    </div>
  );
}
