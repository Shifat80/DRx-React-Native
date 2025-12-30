#!/usr/bin/env node

/**
 * Sync Appwrite Schema Script
 * Adds missing attributes to all collections to match the code requirements
 */

require('dotenv').config();
const { Client, Databases } = require('node-appwrite');

const client = new Client()
    .setEndpoint('https://nyc.cloud.appwrite.io/v1')
    .setProject('69524e2e001dbd3bd160')
    .setKey(process.env.APPWRITE_API_KEY);

const databases = new Databases(client);
const DATABASE_ID = 'drx_main';

// Define all expected attributes per collection
const SCHEMA = {
    users_profile: [
        { key: 'userId', type: 'string', size: 100, required: true },
        { key: 'role', type: 'string', size: 20, required: true },
        { key: 'name', type: 'string', size: 200, required: true },
        { key: 'phone', type: 'string', size: 20, required: true },
        { key: 'photoId', type: 'string', size: 255, required: false },
        { key: 'createdAt', type: 'string', size: 50, required: false },
        { key: 'updatedAt', type: 'string', size: 50, required: false },
    ],
    doctor_profile: [
        { key: 'userId', type: 'string', size: 100, required: true },
        { key: 'designation', type: 'string', size: 200, required: false },
        { key: 'category', type: 'string', size: 100, required: false },
        { key: 'hospitalName', type: 'string', size: 300, required: false },
        { key: 'hospitalAddress', type: 'string', size: 500, required: false },
        { key: 'experience', type: 'integer', required: false },
        { key: 'licenseNumber', type: 'string', size: 100, required: false },
        { key: 'photoId', type: 'string', size: 255, required: false },
    ],
    patient_profile: [
        { key: 'userId', type: 'string', size: 100, required: true },
        { key: 'age', type: 'integer', required: false },
        { key: 'gender', type: 'string', size: 20, required: false },
        { key: 'bloodGroup', type: 'string', size: 10, required: false },
        { key: 'emergencyContact', type: 'string', size: 50, required: false },
    ],
    appointments: [
        { key: 'doctorId', type: 'string', size: 100, required: true },
        { key: 'patientId', type: 'string', size: 100, required: true },
        { key: 'date', type: 'string', size: 20, required: true },
        { key: 'slot', type: 'string', size: 50, required: true },
        { key: 'status', type: 'string', size: 20, required: true },
        { key: 'symptoms', type: 'string', size: 1000, required: false },
        { key: 'createdAt', type: 'string', size: 50, required: false },
    ],
    prescriptions: [
        { key: 'appointmentId', type: 'string', size: 100, required: true },
        { key: 'doctorId', type: 'string', size: 100, required: true },
        { key: 'patientId', type: 'string', size: 100, required: true },
        { key: 'diagnosis', type: 'string', size: 2000, required: true },
        { key: 'medicines', type: 'string', size: 10000, required: true },
        { key: 'tests', type: 'string', size: 2000, required: false },
        { key: 'advice', type: 'string', size: 2000, required: false },
        { key: 'followUpDate', type: 'string', size: 100, required: false },
        { key: 'createdAt', type: 'string', size: 50, required: false },
    ],
    reviews: [
        { key: 'doctorId', type: 'string', size: 100, required: true },
        { key: 'patientId', type: 'string', size: 100, required: true },
        { key: 'appointmentId', type: 'string', size: 100, required: true },
        { key: 'rating', type: 'integer', required: true },
        { key: 'comment', type: 'string', size: 2000, required: false },
        { key: 'createdAt', type: 'string', size: 50, required: false },
    ],
    health_records: [
        { key: 'patientId', type: 'string', size: 100, required: true },
        { key: 'title', type: 'string', size: 200, required: true },
        { key: 'type', type: 'string', size: 50, required: true },
        { key: 'fileId', type: 'string', size: 255, required: false },
        { key: 'notes', type: 'string', size: 1000, required: false },
        { key: 'date', type: 'string', size: 20, required: true },
        { key: 'createdAt', type: 'string', size: 50, required: false },
    ],
};

async function syncSchema() {
    console.log('🔄 Syncing Appwrite Schema...\n');

    if (!process.env.APPWRITE_API_KEY) {
        console.error('❌ ERROR: APPWRITE_API_KEY not set');
        process.exit(1);
    }

    for (const [collectionId, attributes] of Object.entries(SCHEMA)) {
        console.log(`📋 Collection: ${collectionId}`);

        // Get existing attributes
        let existingAttrs = [];
        try {
            const collection = await databases.getCollection(DATABASE_ID, collectionId);
            existingAttrs = collection.attributes.map(a => a.key);
        } catch (error) {
            console.log(`   ⚠️  Collection not found, skipping`);
            continue;
        }

        // Add missing attributes
        for (const attr of attributes) {
            if (existingAttrs.includes(attr.key)) {
                console.log(`   ✓ ${attr.key} (exists)`);
                continue;
            }

            try {
                if (attr.type === 'string') {
                    await databases.createStringAttribute(
                        DATABASE_ID,
                        collectionId,
                        attr.key,
                        attr.size,
                        attr.required,
                        null,
                        false
                    );
                } else if (attr.type === 'integer') {
                    await databases.createIntegerAttribute(
                        DATABASE_ID,
                        collectionId,
                        attr.key,
                        attr.required,
                        null,
                        null,
                        null,
                        false
                    );
                }
                console.log(`   ✅ Added: ${attr.key}`);
            } catch (error) {
                if (error.code === 409) {
                    console.log(`   ✓ ${attr.key} (exists)`);
                } else {
                    console.log(`   ❌ ${attr.key}: ${error.message}`);
                }
            }
        }
        console.log('');
    }

    console.log('✨ Schema sync complete!');
    console.log('⏳ Wait 30 seconds for new attributes to be ready.\n');
}

syncSchema();
