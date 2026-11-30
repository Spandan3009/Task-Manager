const pool = require("../db/pool");

const sortColumns = {
    newest: "created_at DESC, id DESC",
    oldest: "created_at ASC, id ASC"
};

const taskColumns = `
    id,
    title,
    description,
    status,
    created_at AS "createdAt"
`;

async function findAll({ search, status, sort }) {
    const conditions = [];
    const values = [];

    if (search) {
        const escapedSearch = search.replace(/[\\%_]/g, "\\$&");
        values.push(`%${escapedSearch}%`);
        conditions.push(`title ILIKE $${values.length} ESCAPE E'\\\\'`);
    }
    if (status) {
        values.push(status);
        conditions.push(`status = $${values.length}`);
    }

    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    return (await pool.query(
        `SELECT ${taskColumns} FROM tasks ${where} ORDER BY ${sortColumns[sort]}`,
        values
    )).rows;
}

async function findById(id) {
    const result = await pool.query(`SELECT ${taskColumns} FROM tasks WHERE id = $1`, [id]);
    return result.rows[0] || null;
}

async function create({ title, description, status }) {
    const result = await pool.query(
        `INSERT INTO tasks (title, description, status)
         VALUES ($1, $2, $3)
         RETURNING ${taskColumns}`,
        [title, description, status]
    );
    return result.rows[0];
}

async function update(id, { title, description, status }) {
    const result = await pool.query(
        `UPDATE tasks
         SET title = COALESCE($2, title),
             description = COALESCE($3, description),
             status = COALESCE($4, status)
         WHERE id = $1
         RETURNING ${taskColumns}`,
        [id, title ?? null, description ?? null, status ?? null]
    );
    return result.rows[0] || null;
}

async function remove(id) {
    const result = await pool.query(`DELETE FROM tasks WHERE id = $1 RETURNING ${taskColumns}`, [id]);
    return result.rows[0] || null;
}

async function runBulkTransaction(ids, action, status) {
    const client = await pool.connect();
    let transactionStarted = false;

    try {
        await client.query("BEGIN");
        transactionStarted = true;

        const existing = await client.query(
            "SELECT id FROM tasks WHERE id = ANY($1::integer[]) ORDER BY id FOR UPDATE",
            [ids]
        );
        if (existing.rowCount !== ids.length) {
            const found = new Set(existing.rows.map(row => row.id));
            const missing = ids.filter(id => !found.has(id));
            const error = new Error(`Task ID${missing.length === 1 ? "" : "s"} not found: ${missing.join(", ")}.`);
            error.statusCode = 404;
            throw error;
        }

        let result;
        if (action === "update") {
            result = await client.query(
                `UPDATE tasks SET status = $2 WHERE id = ANY($1::integer[])
                 RETURNING ${taskColumns}`,
                [ids, status]
            );
        } else {
            result = await client.query(
                `DELETE FROM tasks WHERE id = ANY($1::integer[])
                 RETURNING ${taskColumns}`,
                [ids]
            );
        }

        await client.query("COMMIT");
        transactionStarted = false;
        return action === "update" ? result.rows : { deletedCount: result.rowCount };
    } catch (error) {
        if (transactionStarted) await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
}

function updateMany(ids, status) {
    return runBulkTransaction(ids, "update", status);
}

function removeMany(ids) {
    return runBulkTransaction(ids, "delete");
}

module.exports = {
    findAll,
    findById,
    create,
    update,
    remove,
    updateMany,
    removeMany
};