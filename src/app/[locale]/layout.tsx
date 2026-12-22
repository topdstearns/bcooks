import './globals.css';
import type {Metadata, Viewport} from 'next';
import {routing} from '@/i18n/routing';
export const metadata: Metadata={metadataBase:new URL('https://www.bcooks.com'),title:'Bobby Stearns | Kansas City Chef',description:'Meet chef Bobby Stearns through his Kansas City kitchens, signature dishes, television cooking segments and published interviews.',alternates:{canonical:'/'},openGraph:{type:'website',siteName:'B Cooks',title:'Bobby Stearns | Kansas City Chef',description:'Explore Bobby’s plates, Independence Square kitchens and local television appearances.',images:[{url:'/images/avatar.jpg',alt:'Chef Bobby Stearns working at the stove'}]},twitter:{card:'summary_large_image'},icons:{icon:'/bc.svg'},manifest:'/manifest.json'};
export const viewport:Viewport={width:'device-width',initialScale:1,maximumScale:1,themeColor:'#f8f8f4'};
export function generateStaticParams(){return routing.locales.map(locale=>({locale}));}
export default function Layout({children}:{children:React.ReactNode}){return <html lang="en" className="bg-background"><body className="font-sans">{children}</body></html>}
