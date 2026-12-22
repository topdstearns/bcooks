type Story = {title:string; outlet:string; date:string; kind:string; summary:string; url:string};
function PressGroup({title,items}:{title:string;items:Story[]}) {
  if (!items.length) return null;
  return <details className="press-group"><summary>{title} <span className="count">{items.length}</span></summary><ul>{items.map(s=><li key={s.url}><p className="credit">{s.outlet} · {s.date}</p><h3><a href={s.url}>{s.title} ↗</a></h3><p>{s.summary}</p></li>)}</ul></details>;
}
export function PressArchive({archive}:{archive:{title:string;items:Story[]}}) {
  const [lead,...rest]=archive.items;
  if (!lead) return null;
  return <section id="press" className="chapter"><p className="kicker">Press & television</p><h2>{archive.title}</h2>
    <article className="feature"><div><p className="kicker">{lead.outlet} · {lead.date}</p><h3>{lead.title}</h3></div><div><p>{lead.summary}</p><a className="textlink" href={lead.url}>Read the feature ↗</a></div></article>
    <PressGroup title="Television appearances" items={rest.filter(s=>s.kind==='Television')}/><PressGroup title="Magazine features" items={rest.filter(s=>s.kind!=='Television')}/>
  </section>;
}
