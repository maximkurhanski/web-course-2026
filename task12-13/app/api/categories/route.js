import { createCategory, getCategories } from '@/lib/finance.js';
import { handleRequest, readJson } from '@/lib/http.js';
import { readCategory } from '@/lib/validation.js';

export const runtime = 'nodejs';

export function GET() {
  return handleRequest(async () => Response.json(await getCategories()));
}

export function POST(request) {
  return handleRequest(async () => {
    const data = readCategory(await readJson(request));
    return Response.json(await createCategory(data), { status: 201 });
  });
}
