// Run with the public HTTPS origin of your own Spring Boot service, without /api/v1.
import { readFileSync, writeFileSync } from 'node:fs';
const origin = new URL(process.argv[2]);
if (origin.protocol !== 'https:' || origin.username || origin.password ||
    origin.pathname !== '/' || origin.search || origin.hash) {
  throw new Error('Provide the HTTPS origin only, without a route, query or credentials.');
}
const file = new URL('./vercel.json', import.meta.url);
const config = JSON.parse(readFileSync(file, 'utf8'));
const source = '/api/:path*';
config.rewrites = [
  { source, destination: origin.origin + '/api/:path*' },
  ...config.rewrites.filter(rule => rule.source !== source),
];
writeFileSync(file, JSON.stringify(config, null, 2) + '\n');
console.log('Wrote the API rewrite to frontend/vercel.json for', origin.origin);
console.log('Check the host before committing. Set VITE_API_BASE_URL=/api/v1 in Vercel.');
