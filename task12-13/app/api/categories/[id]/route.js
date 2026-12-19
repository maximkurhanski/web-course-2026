import { handleRequest} from '@/lib/http.js';
import { readId } from '@/lib/validation';
import { getcategoriesbyid } from '@/lib/finance';

export function GET(request, { params }) {
  return handleRequest(async () => {
    const id = readId((await params).id);
    return Response.json(await getcategoriesbyid(id));
  });
}