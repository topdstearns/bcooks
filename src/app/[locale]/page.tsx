import Image from 'next/image';
import {createCms} from 'v0-cms';
import config from '../../../v0-cms.config';
import {ChefGallery} from '@/components/ChefGallery';
import {KitchenJournal} from '@/components/KitchenJournal';
import {PressArchive} from '@/components/PressArchive';
import './showcase.css';

const cms = createCms({config});
export default async function Home() {
  const [entries, profile, coverage] = await Promise.all([cms.getEntries('plates'), cms.getEntry('profile','bobby'), cms.getEntry('press','coverage')]);
  const plates = entries.map(entry => entry.data).sort((a,b) => a.order-b.order);
  return <><a className="skip" href="#home">Skip to content</a>
    <header><div className="masthead"><a className="brand" href="#home" aria-label="B Cooks home">B<span>cooks</span>.</a><nav aria-label="Main navigation"><a href="#portfolio">Plates</a><a href="#press">Press & TV</a><a href="#chef">Bio</a></nav></div></header>
    <main id="home"><section className="cover" aria-labelledby="chef-name"><div className="cover-copy"><p className="kicker">Chef portfolio <span>/</span> Kansas City, MO</p><h1 id="chef-name">Bobby <em>Stearns.</em></h1><p className="intro">From the kitchens of Independence Square to the set of Kansas City Live.</p><a className="story-link" href="#chef">Meet the chef <span aria-hidden="true">↓</span></a></div><figure className="portrait"><Image fill priority src="/images/avatar.jpg" alt="Bobby Stearns at work over the stove" sizes="(min-width: 800px) 52vw, 100vw"/></figure></section>
    <section id="portfolio" className="chapter"><p className="kicker">The portfolio</p><h2>Selected plates.</h2><ChefGallery plates={plates}/></section>
    {coverage && <PressArchive archive={coverage.data}/>}
    <section id="chef" className="chapter biography"><div><p className="kicker">Biography</p><h2>{profile?.data.title}</h2></div><div><p className="lead">{profile?.data.description}</p><p>{profile?.data.experience}</p><a className="textlink" href="https://cafeveronarestaurant.com/about/">Chef profile at Café Verona ↗</a></div></section>
    <KitchenJournal/></main><footer><a className="brand" href="#home" aria-label="B Cooks, back to top">B<span>cooks</span>.</a><a href="#home">Back to top ↑</a></footer></>;
}
