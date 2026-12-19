import { createTransaction, getTransactions } from '@/lib/finance.js';
import { handleRequest, readJson } from '@/lib/http.js';
import { readFilters, readTransaction } from '@/lib/validation.js';

export const runtime = 'nodejs';

export function GET(request) {
  return handleRequest(async () => {
    const filters = readFilters(new URL(request.url).searchParams);
    return Response.json(await getTransactions(filters));
  });
}

export function POST(request) {
  return handleRequest(async () => {
    const data = readTransaction(await readJson(request));
    return Response.json(await createTransaction(data), { status: 201 });
  });
}
