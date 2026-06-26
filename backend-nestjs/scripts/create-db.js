"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const pg_1 = require("pg");
async function createDb() {
    const client = new pg_1.Client({
        user: 'postgres',
        password: '1234',
        host: 'localhost',
        port: 5432,
        database: 'postgres'
    });
    try {
        await client.connect();
        const res = await client.query("SELECT 1 FROM pg_database WHERE datname = 'ecom_db'");
        if (res.rowCount === 0) {
            console.log('Creating ecom_db...');
            await client.query('CREATE DATABASE "ecom_db"');
            console.log('ecom_db created successfully.');
        }
        else {
            console.log('ecom_db already exists.');
        }
    }
    catch (error) {
        console.error('Failed to create database:', error);
    }
    finally {
        await client.end();
    }
}
createDb();
//# sourceMappingURL=create-db.js.map