export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export async function readJson(request) {
  let body;

  try {
    body = await request.json();
  } catch {
    throw new ApiError(400, 'Тело запроса должно содержать JSON.');
  }

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new ApiError(400, 'Ожидается объект JSON.');
  }

  return body;
}

export async function handleRequest(handler) {
  try {
    return await handler();
  } catch (error) {
    if (error instanceof ApiError) {
      return Response.json({ error: error.message }, { status: error.status });
    }

    console.error(error);
    return Response.json({ error: 'Ошибка сервера.' }, { status: 500 });
  }
}
