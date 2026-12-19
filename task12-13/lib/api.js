async function request(path, { method = 'GET', body, signal } = {}) {
  const options = { method, signal, cache: 'no-store' };

  if (body !== undefined) {
    options.headers = { 'Content-Type': 'application/json' };
    options.body = JSON.stringify(body);
  }

  const response = await fetch(`/api/${path}`, options);
  if (response.status === 204) return null;

  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.error || `Ошибка запроса (${response.status}).`);
  return data;
}

export const api = {
  categories: (signal) => request('categories', { signal }),
  category: (id) => request(`categories/${encodeURIComponent(id)}`),
  createCategory: (body) => request('categories', { method: 'POST', body }),
  transactions(filters, signal) {
    const params = new URLSearchParams(Object.entries(filters).filter(([, value]) => value));
    const query = params.toString();
    return request(query ? `transactions?${query}` : 'transactions', { signal });
  },
  transaction: (id, signal) => request(`transactions/${encodeURIComponent(id)}`, { signal }),
  saveTransaction(body, id) {
    return id === undefined ? request('transactions', { method: 'POST', body })
      : request(`transactions/${encodeURIComponent(id)}`, { method: 'PUT', body });
  },
  deleteTransaction: (id) => request(`transactions/${encodeURIComponent(id)}`, { method: 'DELETE' }),
};
