#!/usr/bin/env node

/**
 * Fix Storage Bucket Permissions Script
 * 
 * Updates storage buckets to allow authenticated users to upload files.
 */

require('dotenv').config();
const { Client, Storage, Permission, Role } = require('node-appwrite');

const client = new Client()
    .setEndpoint('https://nyc.cloud.appwrite.io/v1')
    .setProject('69524e2e001dbd3bd160')
    .setKey(process.env.APPWRITE_API_KEY);

const storage = new Storage(client);

const BUCKETS = [
    { id: 'medical_files', name: 'Medical Files' },
    { id: 'profile_photos', name: 'Profile Photos' },
    { id: 'doctor_licenses', name: 'Doctor Licenses' },
];

async function fixBucketPermissions() {
    console.log('🔧 Fixing Storage Bucket Permissions...\n');

    if (!process.env.APPWRITE_API_KEY) {
        console.error('❌ ERROR: APPWRITE_API_KEY not set in .env file');
        process.exit(1);
    }

    for (const bucket of BUCKETS) {
        console.log(`📦 Updating: ${bucket.name}`);

        try {
            await storage.updateBucket(
                bucket.id,
                bucket.name,
                [
                    Permission.create(Role.users()),   // Any logged-in user can upload
                    Permission.read(Role.any()),       // Anyone can view files
                    Permission.update(Role.users()),   // Users can update their files
                    Permission.delete(Role.users()),   // Users can delete their files
                ],
                true,   // fileSecurity enabled (per-file permissions)
                true,   // enabled
                undefined, // maxFileSize
                undefined, // allowedFileExtensions
                undefined, // compression
                undefined, // encryption
                undefined  // antivirus
            );

            console.log(`   ✅ Updated permissions for ${bucket.name}`);
        } catch (error) {
            if (error.code === 404) {
                console.log(`   ⚠️  Bucket ${bucket.name} not found, skipping`);
            } else {
                console.error(`   ❌ Error: ${error.message}`);
            }
        }
    }

    console.log('\n✨ Bucket permissions update complete!');
    console.log('Authenticated users can now upload files to all buckets.');
}

fixBucketPermissions();
