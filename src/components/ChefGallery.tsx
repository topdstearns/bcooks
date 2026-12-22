'use client';
import {useState} from 'react';
import Image from 'next/image';
export type Plate={title:string;image:string;alt:string};
export function ChefGallery({plates}:{plates:Plate[]}) {
  const [index,setIndex]=useState(0);
  const plate=plates[index];
  if(!plate) return null;
  return <figure className="plate"><div className="plate-image"><Image fill src={plate.image} alt={plate.alt} sizes="(min-width: 1280px) 1160px, 95vw"/></div><figcaption><div aria-live="polite" aria-atomic="true"><span className="credit">Plate {index+1} of {plates.length}</span><h3>{plate.title}</h3></div>{plates.length>1&&<div className="controls">{[-1,1].map(dir=><button key={dir} aria-label={dir===1?'Next plate':'Previous plate'} onClick={()=>setIndex(i=>(i+dir+plates.length)%plates.length)}>{dir===1?'→':'←'}</button>)}</div>}</figcaption></figure>;
}
