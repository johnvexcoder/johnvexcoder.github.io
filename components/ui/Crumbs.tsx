import A from "./A";

export type Crumb = { name: string; path: string };

export default function Crumbs({ trail }: { trail: Crumb[] }) {
  return (
    <nav className="crumbs" aria-label="Breadcrumb">
      <ol>
        {trail.map((item, index) => (
          <li key={item.path}>{index === trail.length - 1 ? <span aria-current="page">{item.name}</span> : <A href={item.path}>{item.name}</A>}</li>
        ))}
      </ol>
    </nav>
  );
}
