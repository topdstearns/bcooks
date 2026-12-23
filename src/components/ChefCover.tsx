import Image from 'next/image';
import type {Plate} from './ChefGallery';

export function ChefCover({plate}: {plate?: Plate}) {
  return <section className="chef-cover" aria-labelledby="chef-name">
    <div className="cover-type"><p className="kicker">Executive chef · Kansas City, MO</p><h1 id="chef-name">Bobby <em>Stearns.</em></h1><p className="cover-intro">From the kitchens of Independence Square to the set of Kansas City Live.</p><a className="cover-link" href="#portfolio">Browse the plates <span aria-hidden="true">↓</span></a></div>
    {plate && <figure className="cover-dish"><Image fill priority src={plate.image} alt={plate.alt} sizes="(min-width: 800px) 52vw, 100vw"/><figcaption><span>On the cover</span>{plate.title}</figcaption></figure>}
  </section>;
}
