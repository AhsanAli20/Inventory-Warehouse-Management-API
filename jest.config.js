// jest.config.js

module.exports = {
    testEnvironment: 'node',
    testMatch: ['**/__tests__/**/*.js', '**/?(*.)+(spec|test).js'],
    setupFilesAfterEnv: ['./jest.setup.js'], // Setup file agar zaroori ho
    // Aapko testing ke dauran environment variables ki zaroorat padegi
};