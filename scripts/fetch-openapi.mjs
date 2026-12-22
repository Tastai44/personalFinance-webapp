// Downloads the OpenAPI document from a running API (development only: the API serves it
// only in Development). Usage: npm run gen:api:live  (API_URL defaults to https://localhost:7180)
import { writeFile } from 'node:fs/promises';

process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0'; // the development certificate is self-signed
const apiUrl = process.env.API_URL ?? 'https://localhost:7180';
const response = await fetch(`${apiUrl}/openapi/v1.json`);
if (!response.ok) throw new Error(`GET ${apiUrl}/openapi/v1.json returned ${response.status}`);
await writeFile('docs/openapi.v1.json', JSON.stringify(await response.json(), null, 2) + '\n');
console.log('Saved docs/openapi.v1.json');
