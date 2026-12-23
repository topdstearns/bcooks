import mdx from '@next/mdx';
import createNextIntlPlugin from 'next-intl/plugin';

const withMDX = mdx({
    extension: /\.mdx?$/,
    options: { },
});

const withNextIntl = createNextIntlPlugin();

/** @type {import('next').NextConfig} */
const nextConfig = {
    async redirects() {
        return ['about','work','gallery','blog'].flatMap(section => ['', '/en', '/id'].map(prefix => ({source:`${prefix}/${section}/:path*`,destination:`/#${section === 'about' ? 'chef' : section === 'blog' ? 'journal' : 'portfolio'}`,permanent:false})));
    },
    async headers(){return [{source:'/:path*',headers:[{key:'X-Content-Type-Options',value:'nosniff'},{key:'Referrer-Policy',value:'strict-origin-when-cross-origin'},{key:'Strict-Transport-Security',value:'max-age=63072000'}]}]},
    pageExtensions: ['ts', 'tsx', 'md', 'mdx'],
};

export default withNextIntl(withMDX(nextConfig));
