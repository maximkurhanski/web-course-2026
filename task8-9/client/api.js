export function createApi(baseUrl) {
    async function request(path, method = 'GET', body) {
        const options = { method };

        if (body !== undefined) {
            options.headers = { 'Content-Type': 'application/json' };
            options.body = JSON.stringify(body);
        }

        try {
            const response = await fetch(`${baseUrl}${path}`, options);

            if (!response.ok) {
                const error = await response.json().catch(() => null);
                throw new Error(error?.error ?? `Ошибка сервера (${response.status})`);
            }

            return response.status === 204 ? null : await response.json();
        } catch (error) {
            if (error instanceof TypeError) {
                throw new Error('Не удалось подключиться к серверу. Проверьте, запущен ли он.');
            }

            throw error;
        }
    }

    function getTransactions(filters) {
        const params = new URLSearchParams();

        for (const [name, value] of Object.entries(filters)) {
            if (value) {
                params.set(name, value);
            }
        }

        const query = params.toString();
        return request(query ? `/transactions?${query}` : '/transactions');
    }

    return {
        getCategories: () => request('/categories'),
        createCategory: (data) => request('/categories', 'POST', data),
        getTransactions,
        createTransaction: (data) => request('/transactions', 'POST', data),
        updateTransaction: (id, data) => request(`/transactions/${id}`, 'PUT', data),
        deleteTransaction: (id) => request(`/transactions/${id}`, 'DELETE')
    };
}