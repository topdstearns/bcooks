import Image from 'next/image';
import {createCms} from 'v0-cms';
import config from '../../../v0-cms.config';
import {ChefGallery} from '@/components/ChefGallery';
import {KitchenJournal} from '@/components/KitchenJournal';
import {PressArchive} from '@/components/PressArchive';
import './showcase.css';
const cms=createCms({config});
export default async function Home(){
  const [entries,profile,coverage]=await Promise.all([cms.getEntries('plates'),cms.getEntry('profile','bobby'),cms.getEntry('press','coverage')]);
  const plates=entries.map(x=>x.data).sort((a,b)=>a.order-b.order);
  return <><header><a className="brand" href="#home" aria-label="B Cooks home">B<span>cooks</span><i>.</i></a><nav aria-label="Main navigation"><a href="#chef">The chef</a><a href="#press">Press & TV</a><a href="#portfolio">Plates</a></nav></header>
    <main id="home"><section className="portrait-cover"><Image src="/images/avatar.jpg" fill priority sizes="100vw" alt="Bobby Stearns working at the stove"/><div className="cover-copy"><div className="eyebrow"><b className="dash"/>Kansas City, Missouri</div><h1>Bobby<br/><em>Stearns.</em></h1><p>From Independence Square to the studio kitchen.</p><a className="cover-link" href="#press">Explore press & television ↓</a></div></section>
    <section id="chef" className="story-intro"><div><div className="eyebrow"><b className="dash"/>The chef</div><h2>{profile?.data.title}</h2></div><div><p>{profile?.data.description}</p><p>{profile?.data.experience}</p><a className="textlink" href="https://cafeveronarestaurant.com/about/">Chef profile at Café Verona ↗</a></div></section>
    {coverage&&<PressArchive archive={coverage.data}/>}
    <section id="portfolio" className="portfolio"><div className="sectionhead"><div><div className="eyebrow"><b className="dash"/>The portfolio</div><h2>Selected plates.</h2></div><a href="#journal" className="textlink">Kitchen journal ↓</a></div><ChefGallery plates={plates}/><div className="plates">{plates.map(p=><figure key={p.image}><Image src={p.image} width={540} height={600} alt={p.alt}/><figcaption><h3>{p.title}</h3></figcaption></figure>)}</div></section><KitchenJournal/></main>
    <footer><a className="brand" href="#home">B<span>cooks</span>.</a><span>Kansas City, Missouri</span><a href="https://www.instagram.com/bobbycookskc/">Instagram ↗</a></footer></>
}
