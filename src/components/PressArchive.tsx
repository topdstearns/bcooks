type Story = {title:string; outlet:string; date:string; kind:string; summary:string; url:string};
export function PressArchive({archive}:{archive:{title:string;items:Story[]}}) {
  const [lead,...rest]=archive.items;
  if(!lead) return null;
  return <section id="press" className="press"><div className="eyebrow"><b className="dash"/>Media archive</div><h2>{archive.title}</h2>
    <article className="cover-story"><div><div className="eyebrow">{lead.kind} · {lead.date}</div><h3>{lead.title}</h3><span className="byline">{lead.outlet}</span></div><div><p>{lead.summary}</p><a className="textlink" href={lead.url}>Read the feature ↗</a></div></article>
    <div className="media-columns">{[true,false].map(tv=><div key={String(tv)}><h3 className="shelf-title">{tv?'In the studio':'From the magazines'}</h3>{rest.filter(s=>(s.kind==='Television')===tv).map(s=><article className="clipping" key={s.url}><p className="credit">{s.outlet} · {s.date}</p><h4><a href={s.url}>{s.title} <span aria-hidden="true">↗</span></a></h4><p>{s.summary}</p></article>)}</div>)}</div></section>
}
