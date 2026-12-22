// Vercel entry point for POST /api/create-order. The logic is shared with
// Cloudflare Pages and lives in functions/api/create-order.js.
import { onRequestOptions, onRequestPost } from '../functions/api/create-order.js';

export const POST = (request) => onRequestPost({ request, env: process.env });
export const OPTIONS = () => onRequestOptions({ env: process.env });
