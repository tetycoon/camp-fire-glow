// Vercel entry point for POST /api/verify-payment. The logic is shared with
// Cloudflare Pages and lives in functions/api/verify-payment.js.
import { onRequestOptions, onRequestPost } from '../functions/api/verify-payment.js';

export const POST = (request) => onRequestPost({ request, env: process.env });
export const OPTIONS = () => onRequestOptions({ env: process.env });
