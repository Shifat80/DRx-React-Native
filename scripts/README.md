# Appwrite Database Setup - Automated

This directory contains scripts to automatically set up your Appwrite database structure.

## Quick Start

### 1. Install Appwrite SDK for Node

```bash
npm install node-appwrite --save-dev
```

### 2. Get Your API Key

1. Go to [Appwrite Console](https://cloud.appwrite.io/console)
2. Select your project (DRX - `69524e2e001dbd3bd160`)
3. Navigate to **Settings** → **API Keys**
4. Click **Create API Key**
5. Name: `Database Setup Key`
6. Scopes: Select **ALL** (or at minimum: `databases.*`, `collections.*`, `attributes.*`, `indexes.*`, `buckets.*`)
7. Never expires (or set long expiration)
8. Copy the API key

### 3. Set Environment Variable

**Windows (PowerShell):**
```powershell
$env:APPWRITE_API_KEY="your-api-key-here"
```

**Windows (CMD):**
```cmd
set APPWRITE_API_KEY=your-api-key-here
```

**Mac/Linux:**
```bash
export APPWRITE_API_KEY="your-api-key-here"
```

### 4. Run the Setup Script

```bash
node scripts/setup-appwrite.js
```

## What Gets Created

### Database
- **Name**: DRX Main Database
- **ID**: `drx_main`

### Collections (8 total)
1. **users_profile** - User accounts (doctor/patient)
2. **doctor_profile** - Doctor information, specialization, ratings
3. **patient_profile** - Patient health information
4. **appointments** - Booking system
5. **prescriptions** - Medical prescriptions
6. **messages** - Chat messages
7. **reviews** - Doctor ratings & reviews
8. **health_records** - Patient medical history

### Storage Buckets (3 total)
1. **medical_files** - Prescriptions, reports, X-rays (50MB max)
2. **profile_photos** - User profile pictures (5MB max)
3. **doctor_licenses** - Medical license documents (10MB max, admin-only access)

## Script Features

✅ **Idempotent** - Safe to run multiple times
✅ **Error Handling** - Skips existing resources
✅ **Progress Logging** - Shows detailed progress
✅ **Automatic Retry** - Waits for attributes before creating indexes

## Troubleshooting

### Error: "APPWRITE_API_KEY environment variable not set"
- Make sure you set the environment variable in the same terminal session
- Verify with: `echo $env:APPWRITE_API_KEY` (PowerShell) or `echo %APPWRITE_API_KEY%` (CMD)

### Error: "401 Unauthorized"
- Your API key is invalid or expired
- Generate a new API key with full permissions

### Error: "404 Project Not Found"
- Verify your project ID in `appwrite.json`
- Check that you're logged into the correct Appwrite account

### Partial Setup
- The script is idempotent - just run it again
- It will skip existing resources and create missing ones

## Manual Verification

After running the script, verify in Appwrite Console:

1. **Database** → Check `drx_main` exists
2. **Collections** → Verify all 8 collections
3. **Storage** → Confirm all 3 buckets

## Alternative: Appwrite CLI

If you prefer the official CLI:

```bash
# Install CLI
npm install -g appwrite-cli

# Login
appwrite login

# Deploy
appwrite deploy database
```

## Configuration File

The database structure is defined in [`appwrite.json`](../appwrite.json). You can modify:
- Collection permissions
- Attribute sizes
- Index types
- Storage limits

After changes, re-run the setup script.

## Next Steps

Once setup is complete:
1. ✅ Database is ready
2. ✅ Run the app: `npx expo start`
3. ✅ Test registration & login
4. ✅ Create doctor/patient profiles
