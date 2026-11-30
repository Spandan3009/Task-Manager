(() => {
    const baseUrl = "/api/tasks";

    async function request(url, options = {}) {
        let response;
        try {
            response = await fetch(url, {
                headers: { "Content-Type": "application/json" },
                ...options
            });
        } catch (error) {
            throw new Error(`Network error: ${error.message || "Could not reach the server."}`);
        }

        let payload;
        try {
            payload = await response.json();
        } catch {
            payload = null;
        }

        if (!response.ok) {
            throw new Error(payload?.error || `Request failed with status ${response.status}.`);
        }
        return payload;
    }

    function getAllTasks(filters = {}) {
        const query = new URLSearchParams();
        if (filters.search) query.set("search", filters.search);
        if (filters.status && filters.status !== "All") query.set("status", filters.status);
        if (filters.sort) query.set("sort", filters.sort);
        const suffix = query.size ? `?${query}` : "";
        return request(`${baseUrl}${suffix}`);
    }

    function getTaskById(id) {
        return request(`${baseUrl}/${encodeURIComponent(id)}`);
    }

    function addTask(task) {
        return request(baseUrl, { method: "POST", body: JSON.stringify(task) });
    }

    function updateTask(id, changes) {
        return request(`${baseUrl}/${encodeURIComponent(id)}`, {
            method: "PATCH",
            body: JSON.stringify(changes)
        });
    }

    function deleteTask(id) {
        return request(`${baseUrl}/${encodeURIComponent(id)}`, { method: "DELETE" });
    }

    function bulkUpdateTasks(ids, status) {
        return request(`${baseUrl}/bulk`, {
            method: "PATCH",
            body: JSON.stringify({ ids, status })
        });
    }

    function bulkDeleteTasks(ids) {
        return request(`${baseUrl}/bulk-delete`, {
            method: "POST",
            body: JSON.stringify({ ids })
        });
    }

    window.taskApi = {
        getAllTasks,
        getTaskById,
        addTask,
        updateTask,
        deleteTask,
        bulkUpdateTasks,
        bulkDeleteTasks
    };
})();