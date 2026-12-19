import { deleteTransaction, getTransaction, updateTransaction } from '@/lib/finance.js';
import { handleRequest, readJson } from '@/lib/http.js';
import { readId, readTransaction } from '@/lib/validation.js';

export const runtime = 'nodejs';

export function GET(request, { params }) {
  return handleRequest(async () => {
    const id = readId((await params).id);
    return Response.json(await getTransaction(id));
  });
}

export function PUT(request, { params }) {
  return handleRequest(async () => {
    const id = readId((await params).id);
    const data = readTransaction(await readJson(request));
    return Response.json(await updateTransaction(id, data));
  });
}

export function DELETE(request, { params }) {
  return handleRequest(async () => {
    const id = readId((await params).id);
    await deleteTransaction(id);
    return new Response(null, { status: 204 });
  });
}
