import Image from 'next/image';

export type Plate = {title:string; image:string; alt:string};
export function ChefGallery({plates}:{plates:Plate[]}) {
  return <div className="photo-grid">{plates.map(plate => <figure className="dish" key={plate.image}>
    <div className="dish-frame"><Image fill src={plate.image} alt={plate.alt} sizes="(min-width: 1200px) 560px, (min-width: 650px) 46vw, 92vw"/></div>
    <figcaption><h3>{plate.title}</h3></figcaption>
  </figure>)}</div>;
}
