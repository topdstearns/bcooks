'use client';
import {useState} from 'react';
import Image from 'next/image';
export type Plate={title:string;image:string;alt:string};
export function ChefGallery({plates}:{plates:Plate[]}){const [index,setIndex]=useState(0);const plate=plates[index];if(!plate)return null;return <figure className="frame"><Image src={plate.image} alt={plate.alt} fill priority sizes="(min-width: 800px) 50vw, 100vw"/><figcaption><div aria-live="polite"><span className="micro">Plate {String(index+1).padStart(2,'0')} / {String(plates.length).padStart(2,'0')}</span><span className="caption">{plate.title}</span></div><div className="controls">{[-1,1].map(dir=><button key={dir} aria-label={dir===1?'Next plate':'Previous plate'} onClick={()=>setIndex((index+dir+plates.length)%plates.length)}>{dir===1?'→':'←'}</button>)}</div></figcaption></figure>}
