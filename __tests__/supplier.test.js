// __tests__/supplier.test.js

const request = require('supertest');
const app = require('../server'); // Express app import karna hoga (jiske liye aapko server.js se app export karna padega)
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');

// NOTE: Test environment ko mock karna zaroori hai. 
// Testing se pehle DB connection ko setup aur tear-down karna padega.

// Helper function to get a valid admin token for testing
const getAdminToken = () => {
    // Ye token aapko existing user ID se banakar use karna padega
    const id = new mongoose.Types.ObjectId().toHexString(); // Dummy ID
    return jwt.sign({ id: id, role: 'admin' }, process.env.JWT_ACCESS_SECRET);
};

describe('Supplier API Endpoints', () => {
    
    it('GET /api/suppliers should fetch all suppliers (Protected)', async () => {
        const res = await request(app)
            .get('/api/suppliers')
            .set('Authorization', `Bearer ${getAdminToken()}`);

        expect(res.statusCode).toEqual(200);
        expect(Array.isArray(res.body.data)).toBeTruthy();
    });

    it('POST /api/suppliers should fail with 400 if validation fails', async () => {
        const res = await request(app)
            .post('/api/suppliers')
            .set('Authorization', `Bearer ${getAdminToken()}`)
            .send({
                name: 'T', // Too short name
                contact: 'John Doe',
                email: 'invalid-email' // Invalid email
            });

        expect(res.statusCode).toEqual(400);
        expect(res.body.message).toContain('Validation failed');
    });

    // ... Aur tests yahan likhe ja sakte hain (Successful POST, PUT, DELETE)
});