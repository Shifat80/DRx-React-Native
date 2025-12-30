#!/usr/bin/env node

/**
 * Appwrite Database Setup Script
 * 
 * This script automates the creation of:
 * - Database
 * - Collections with attributes and indexes
 * - Storage buckets
 * 
 * Usage: node scripts/setup-appwrite.js
 */

require('dotenv').config();
const { Client, Databases, Storage, ID } = require('node-appwrite');
const config = require('../appwrite.json');

// Initialize Appwrite client
const client = new Client()
    .setEndpoint('https://nyc.cloud.appwrite.io/v1')
    .setProject(config.projectId)
    .setKey(process.env.APPWRITE_API_KEY); // Set this in your environment

const databases = new Databases(client);
const storage = new Storage(client);

// Helper function to wait
const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function createDatabase() {
    console.log('\n🗄️  Creating Database...');

    const db = config.databases[0];

    try {
        await databases.create(db.databaseId, db.name);
        console.log(`✅ Database "${db.name}" created successfully!`);
    } catch (error) {
        if (error.code === 409) {
            console.log(`ℹ️  Database "${db.name}" already exists`);
        } else {
            throw error;
        }
    }

    await wait(1000);
}

async function createCollection(databaseId, collection) {
    console.log(`\n📦 Creating collection: ${collection.name}`);

    try {
        // Create collection without permissions (they're handled at document level with documentSecurity)
        await databases.createCollection(
            databaseId,
            collection.collectionId,
            collection.name,
            [], // Empty permissions array - document security will handle this
            collection.documentSecurity || true,
            collection.enabled || true
        );

        console.log(`✅ Collection "${collection.name}" created`);
        await wait(1000);

        // Create attributes
        console.log(`  📝 Creating attributes...`);
        for (const attr of collection.attributes) {
            try {
                if (attr.type === 'string') {
                    await databases.createStringAttribute(
                        databaseId,
                        collection.collectionId,
                        attr.key,
                        attr.size,
                        attr.required,
                        attr.default,
                        attr.array || false
                    );
                } else if (attr.type === 'integer') {
                    await databases.createIntegerAttribute(
                        databaseId,
                        collection.collectionId,
                        attr.key,
                        attr.required,
                        attr.min,
                        attr.max,
                        attr.default,
                        attr.array || false
                    );
                } else if (attr.type === 'float') {
                    await databases.createFloatAttribute(
                        databaseId,
                        collection.collectionId,
                        attr.key,
                        attr.required,
                        attr.min,
                        attr.max,
                        attr.default,
                        attr.array || false
                    );
                } else if (attr.type === 'boolean') {
                    await databases.createBooleanAttribute(
                        databaseId,
                        collection.collectionId,
                        attr.key,
                        attr.required,
                        attr.default,
                        attr.array || false
                    );
                } else if (attr.type === 'datetime') {
                    await databases.createDatetimeAttribute(
                        databaseId,
                        collection.collectionId,
                        attr.key,
                        attr.required,
                        attr.default,
                        attr.array || false
                    );
                } else if (attr.type === 'enum') {
                    await databases.createEnumAttribute(
                        databaseId,
                        collection.collectionId,
                        attr.key,
                        attr.elements,
                        attr.required,
                        attr.default,
                        attr.array || false
                    );
                }

                console.log(`    ✓ ${attr.key} (${attr.type})`);
                await wait(500);
            } catch (error) {
                if (error.code === 409) {
                    console.log(`    ℹ️  ${attr.key} already exists`);
                } else {
                    console.error(`    ❌ Failed to create ${attr.key}:`, error.message);
                }
            }
        }

        // Wait for attributes to be ready
        console.log(`  ⏳ Waiting for attributes to be ready...`);
        await wait(3000);

        // Create indexes
        if (collection.indexes && collection.indexes.length > 0) {
            console.log(`  🔍 Creating indexes...`);
            for (const index of collection.indexes) {
                try {
                    await databases.createIndex(
                        databaseId,
                        collection.collectionId,
                        index.key,
                        index.type,
                        index.attributes,
                        index.orders || []
                    );
                    console.log(`    ✓ ${index.key}`);
                    await wait(500);
                } catch (error) {
                    if (error.code === 409) {
                        console.log(`    ℹ️  ${index.key} already exists`);
                    } else {
                        console.error(`    ❌ Failed to create index ${index.key}:`, error.message);
                    }
                }
            }
        }

    } catch (error) {
        if (error.code === 409) {
            console.log(`ℹ️  Collection "${collection.name}" already exists`);
        } else {
            throw error;
        }
    }
}

async function createBucket(bucket) {
    console.log(`\n🪣 Creating bucket: ${bucket.name}`);

    try {
        await storage.createBucket(
            bucket.bucketId,
            bucket.name,
            [], // Empty permissions - fileSecurity handles this
            bucket.fileSecurity || true,
            bucket.enabled || true,
            bucket.maximumFileSize,
            bucket.allowedFileExtensions || [],
            bucket.compression || 'none',
            bucket.encryption || false,
            bucket.antivirus || false
        );

        console.log(`✅ Bucket "${bucket.name}" created successfully!`);
    } catch (error) {
        if (error.code === 409) {
            console.log(`ℹ️  Bucket "${bucket.name}" already exists`);
        } else {
            throw error;
        }
    }

    await wait(1000);
}

async function main() {
    console.log('🚀 Starting Appwrite Setup...');
    console.log(`📍 Project: ${config.projectName} (${config.projectId})`);

    if (!process.env.APPWRITE_API_KEY) {
        console.error('\n❌ ERROR: APPWRITE_API_KEY environment variable not set!');
        console.log('\n💡 Generate an API key in the Appwrite Console:');
        console.log('   1. Go to https://cloud.appwrite.io/console');
        console.log('   2. Select your project');
        console.log('   3. Go to Settings > API Keys');
        console.log('   4. Create a new API key with full permissions');
        console.log('   5. Set it: export APPWRITE_API_KEY="your-api-key"\n');
        process.exit(1);
    }

    try {
        // Create database
        await createDatabase();

        const db = config.databases[0];

        // Create all collections
        for (const collection of db.collections) {
            await createCollection(db.databaseId, collection);
        }

        // Create storage buckets
        console.log('\n📦 Creating Storage Buckets...');
        for (const bucket of config.buckets) {
            await createBucket(bucket);
        }

        console.log('\n✨ Setup completed successfully!');
        console.log('\n📋 Summary:');
        console.log(`   Database: ${db.name}`);
        console.log(`   Collections: ${db.collections.length}`);
        console.log(`   Storage Buckets: ${config.buckets.length}`);
        console.log('\n🎉 Your Appwrite backend is ready!');

    } catch (error) {
        console.error('\n❌ Setup failed:', error.message);
        console.error(error);
        process.exit(1);
    }
}

main();
