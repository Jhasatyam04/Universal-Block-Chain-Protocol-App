import { MetadataRoute } from 'next'
 
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'UBP - Universal Blockchain Protocol',
    short_name: 'UBP Protocol',
    description: 'Cross-chain crypto swaps, payments, and blockchain URL shortening. The HTTP of Web3.',
    start_url: '/',
    display: 'standalone',
    background_color: '#171717',
    theme_color: '#9333ea',
    icons: [
      {
        src: '/favicon.ico',
        sizes: 'any',
        type: 'image/x-icon',
      },
    ],
  }
}
