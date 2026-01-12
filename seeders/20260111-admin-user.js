'use strict';
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

module.exports = {
    up: async (queryInterface, Sequelize) => {
        const hashedPassword = await bcrypt.hash('admin123', 10);
        const apiKey = 'admin-api-key-' + uuidv4();

        await queryInterface.bulkInsert('users', [{
            username: 'admin',
            password: hashedPassword,
            api_key: apiKey,
            role: 'admin',
            created_at: new Date()
        }]);
    },

    down: async (queryInterface, Sequelize) => {
        await queryInterface.bulkDelete('users', { username: 'admin' });
    }
};
