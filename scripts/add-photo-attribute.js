#!/usr/bin/env node

/**
 * Add photoId attribute to doctor_profile collection
 */

require('dotenv').config();
const { Client, Databases } = require('node-appwrite');

const client = new Client()
    .setEndpoint('https://nyc.cloud.appwrite.io/v1')
    .setProject('69524e2e001dbd3bd160')
    .setKey(process.env.APPWRITE_API_KEY);

const databases = new Databases(client);

async function addPhotoAttribute() {
    console.log('🔧 Adding photoId attribute to doctor_profile...\n');

    if (!process.env.APPWRITE_API_KEY) {
        console.error('❌ ERROR: APPWRITE_API_KEY not set');
        process.exit(1);
    }

    try {
        await databases.createStringAttribute(
            'drx_main',
            'doctor_profile',
            'photoId',
            255,
            false,  // not required
            null,   // default value
            false   // not array
        );
        console.log('✅ Added photoId attribute to doctor_profile');
    } catch (error) {
        if (error.code === 409) {
            console.log('ℹ️  photoId attribute already exists');
        } else {
            console.error('❌ Error:', error.message);
        }
    }

    // Also add to users_profile for storing profile photos
    try {
        await databases.createStringAttribute(
            'drx_main',
            'users_profile',
            'photoId',
            255,
            false,
            null,
            false
        );
        console.log('✅ Added photoId attribute to users_profile');
    } catch (error) {
        if (error.code === 409) {
            console.log('ℹ️  photoId attribute already exists in users_profile');
        } else {
            console.error('❌ Error:', error.message);
        }
    }

    console.log('\n✨ Done! Wait ~30 seconds for attributes to be ready.');
}

addPhotoAttribute();
