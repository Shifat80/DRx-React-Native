#!/usr/bin/env node

/**
 * Fix Collection Permissions Script
 * Updates all collections to allow authenticated users proper access
 */

require('dotenv').config();
const { Client, Databases, Permission, Role } = require('node-appwrite');

const client = new Client()
    .setEndpoint('https://nyc.cloud.appwrite.io/v1')
    .setProject('69524e2e001dbd3bd160')
    .setKey(process.env.APPWRITE_API_KEY);

const databases = new Databases(client);
const DATABASE_ID = 'drx_main';

// Collection permissions configuration
const COLLECTION_PERMISSIONS = {
    users_profile: [
        Permission.create(Role.users()),
        Permission.read(Role.any()),
        Permission.update(Role.users()),
    ],
    doctor_profile: [
        Permission.create(Role.users()),
        Permission.read(Role.any()),
        Permission.update(Role.users()),
    ],
    patient_profile: [
        Permission.create(Role.users()),
        Permission.read(Role.users()),
        Permission.update(Role.users()),
    ],
    appointments: [
        Permission.create(Role.users()),
        Permission.read(Role.users()),
        Permission.update(Role.users()),  // Both doctor and patient can update
        Permission.delete(Role.users()),
    ],
    prescriptions: [
        Permission.create(Role.users()),
        Permission.read(Role.users()),
    ],
    reviews: [
        Permission.create(Role.users()),
        Permission.read(Role.any()),
    ],
    health_records: [
        Permission.create(Role.users()),
        Permission.read(Role.users()),
        Permission.update(Role.users()),
        Permission.delete(Role.users()),
    ],
    messages: [
        Permission.create(Role.users()),
        Permission.read(Role.users()),
    ],
};

async function fixCollectionPermissions() {
    console.log('🔧 Fixing Collection Permissions...\n');

    if (!process.env.APPWRITE_API_KEY) {
        console.error('❌ ERROR: APPWRITE_API_KEY not set');
        process.exit(1);
    }

    for (const [collectionId, permissions] of Object.entries(COLLECTION_PERMISSIONS)) {
        console.log(`📋 Updating: ${collectionId}`);

        try {
            await databases.updateCollection(
                DATABASE_ID,
                collectionId,
                collectionId,  // name
                permissions,
                true,  // documentSecurity
                true   // enabled
            );
            console.log(`   ✅ Updated`);
        } catch (error) {
            if (error.code === 404) {
                console.log(`   ⚠️  Not found, skipping`);
            } else {
                console.log(`   ❌ Error: ${error.message}`);
            }
        }
    }

    console.log('\n✨ Collection permissions updated!');
    console.log('Authenticated users can now update appointments.\n');
}

fixCollectionPermissions();
