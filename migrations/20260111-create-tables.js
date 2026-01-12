'use strict';

module.exports = {
    up: async (queryInterface, Sequelize) => {
        // Create users table
        await queryInterface.createTable('users', {
            id: {
                type: Sequelize.INTEGER,
                primaryKey: true,
                autoIncrement: true
            },
            username: {
                type: Sequelize.STRING(50),
                allowNull: false,
                unique: true
            },
            password: {
                type: Sequelize.STRING(255),
                allowNull: false
            },
            api_key: {
                type: Sequelize.STRING(100),
                allowNull: false,
                unique: true
            },
            role: {
                type: Sequelize.ENUM('user', 'admin'),
                defaultValue: 'user'
            },
            created_at: {
                type: Sequelize.DATE,
                defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
            }
        });

        // Create favorites table
        await queryInterface.createTable('favorites', {
            id: {
                type: Sequelize.INTEGER,
                primaryKey: true,
                autoIncrement: true
            },
            user_id: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: {
                    model: 'users',
                    key: 'id'
                },
                onDelete: 'CASCADE'
            },
            track_id: {
                type: Sequelize.STRING(50),
                allowNull: false
            },
            title: {
                type: Sequelize.STRING(255),
                allowNull: false
            },
            artist: {
                type: Sequelize.STRING(255),
                allowNull: false
            },
            cover_url: {
                type: Sequelize.TEXT
            },
            created_at: {
                type: Sequelize.DATE,
                defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
            }
        });

        // Create playlists table
        await queryInterface.createTable('playlists', {
            id: {
                type: Sequelize.INTEGER,
                primaryKey: true,
                autoIncrement: true
            },
            user_id: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: {
                    model: 'users',
                    key: 'id'
                },
                onDelete: 'CASCADE'
            },
            name: {
                type: Sequelize.STRING(100),
                allowNull: false
            },
            created_at: {
                type: Sequelize.DATE,
                defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
            }
        });

        // Create playlist_songs table
        await queryInterface.createTable('playlist_songs', {
            id: {
                type: Sequelize.INTEGER,
                primaryKey: true,
                autoIncrement: true
            },
            playlist_id: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: {
                    model: 'playlists',
                    key: 'id'
                },
                onDelete: 'CASCADE'
            },
            track_id: {
                type: Sequelize.STRING(50),
                allowNull: false
            },
            title: {
                type: Sequelize.STRING(255),
                allowNull: false
            },
            artist: {
                type: Sequelize.STRING(255),
                allowNull: false
            },
            cover_url: {
                type: Sequelize.TEXT
            },
            created_at: {
                type: Sequelize.DATE,
                defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
            }
        });

        // Add indexes
        await queryInterface.addIndex('favorites', ['user_id', 'track_id'], { unique: true });
        await queryInterface.addIndex('playlist_songs', ['playlist_id', 'track_id'], { unique: true });
    },

    down: async (queryInterface, Sequelize) => {
        await queryInterface.dropTable('playlist_songs');
        await queryInterface.dropTable('playlists');
        await queryInterface.dropTable('favorites');
        await queryInterface.dropTable('users');
    }
};
