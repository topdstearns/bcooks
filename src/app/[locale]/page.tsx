import Image from 'next/image';
import {createCms} from 'v0-cms';
import config from '../../../v0-cms.config';
import {ChefCover} from '@/components/ChefCover';
import {ChefGallery} from '@/components/ChefGallery';
import {KitchenJournal} from '@/components/KitchenJournal';
import {PressArchive} from '@/components/PressArchive';
import './showcase.css';
import './edition.css';

const cms = createCms({config});
export default async function Home() {
  const [entries, profile, coverage] = await Promise.all([cms.getEntries('plates'), cms.getEntry('profile','bobby'), cms.getEntry('press','coverage')]);
  const plates = entries.map(entry => entry.data).sort((a,b) => a.order-b.order);
  return <><a className="skip" href="#home">Skip to content</a>
    <header><div className="masthead"><a className="brand" href="#home" aria-label="B Cooks home">B<span>cooks</span>.</a><nav aria-label="Main navigation"><a href="#portfolio">Plates</a><a href="#press">Press & TV</a><a href="#chef">Bio</a></nav></div></header>
    <main id="home"><ChefCover plate={plates[0]}/>
    <section id="portfolio" className="chapter"><p className="kicker">From the kitchen</p><h2>Selected plates.</h2><ChefGallery plates={plates.slice(1)}/></section>
    {coverage && <PressArchive archive={coverage.data}/>}
    <section id="chef" className="chapter biography"><div><p className="kicker">Biography</p><h2>{profile?.data.title}</h2><div className="chef-photo"><Image src="/images/avatar.jpg" alt="Bobby Stearns working at the stove" fill sizes="(min-width: 800px) 44vw, 90vw"/></div></div><div><p className="lead">{profile?.data.description}</p><p>{profile?.data.experience}</p><div className="kitchen-links"><p className="kicker">On Independence Square</p><a href="https://opheliasrestaurant.com/about/">Ophelia’s Restaurant & Inn <span aria-hidden="true">↗</span></a><a href="https://cafeveronarestaurant.com/about/">Café Verona <span aria-hidden="true">↗</span></a></div></div></section>
    <KitchenJournal/></main><footer><a className="brand" href="#home" aria-label="B Cooks, back to top">B<span>cooks</span>.</a><a href="#home">Back to top ↑</a></footer></>;
}
