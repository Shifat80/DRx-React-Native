# Appwrite Database Setup Guide

## Prerequisites

1. **Appwrite Account**: Premium account with Functions enabled
2. **Project ID**: `69524e2e001dbd3bd160`
3. **Endpoint**: `https://nyc.cloud.appwrite.io/v1`

---

## Step 1: Create Database

1. Open Appwrite Console
2. Navigate to **Databases**
3. Click **Create Database**
   - Database ID: `drx_main`
   - Name: `DRX Main Database`

---

## Step 2: Create Collections

### Collection 1: `users_profile`

**Attributes:**
| Name | Type | Size | Required | Array |
|------|------|------|----------|-------|
| userId | string | 100 | ✓ | ✗ |
| role | enum | - | ✓ | ✗ |
| name | string | 200 | ✓ | ✗ |
| phone | string | 20 | ✓ | ✗ |
| photo | string | 100 | ✗ | ✗ |
| createdAt | datetime | - | ✓ | ✗ |
| updatedAt | datetime | - | ✓ | ✗ |

**Enum Values for `role`:** `doctor`, `patient`

**Indexes:**
- `userId` (key, unique, ASC)

**Permissions:**
- Create: `users`
- Read: `any`
- Update: `user:[USER_ID]`
- Delete: None

---

### Collection 2: `doctor_profile`

**Attributes:**
| Name | Type | Size | Required | Array |
|------|------|------|----------|-------|
| userId | string | 100 | ✓ | ✗ |
| designation | string | 200 | ✓ | ✗ |
| specialization | string | 100 | ✗ | ✓ |
| category | enum | - | ✓ | ✗ |
| hospitalName | string | 300 | ✓ | ✗ |
| hospitalAddress | string | 500 | ✓ | ✗ |
| experience | integer | - | ✓ | ✗ |
| totalPatients | integer | - | ✓ | ✗ |
| rating | float | - | ✓ | ✗ |
| verified | boolean | - | ✓ | ✗ |
| licenseNumber | string | 100 | ✓ | ✗ |
| licenseDocument | string | 100 | ✗ | ✗ |
| availability | string | 5000 | ✗ | ✗ |

**Enum Values for `category`:** `Cardiologist`, `Dermatologist`, `Pediatrician`, `Orthopedic`, `Neurologist`, `Gynecologist`, `Psychiatrist`, `General Physician`, `ENT Specialist`, `Ophthalmologist`

**Indexes:**
- `userId` (key, unique, ASC)
- `verified_rating` (fulltext, multiple: verified, rating, DESC)
- `category` (key, ASC)

**Permissions:**
- Create: `users`
- Read: `any`
- Update: `user:[DOC_USER_ID]`
- Delete: None

---

### Collection 3: `patient_profile`

**Attributes:**
| Name | Type | Size | Required | Array |
|------|------|------|----------|-------|
| userId | string | 100 | ✓ | ✗ |
| age | integer | - | ✓ | ✗ |
| gender | enum | - | ✓ | ✗ |
| bloodGroup | string | 5 | ✓ | ✗ |
| chronicConditions | string | 100 | ✗ | ✓ |
| allergies | string | 100 | ✗ | ✓ |
| emergencyContact | string | 1000 | ✓ | ✗ |

**Enum Values for `gender`:** `male`, `female`, `other`

**Indexes:**
- `userId` (key, unique, ASC)

**Permissions:**
- Create: `users`
- Read: `user:[PATIENT_USER_ID]`
- Update: `user:[PATIENT_USER_ID]`
- Delete: None

---

### Collection 4: `appointments`

**Attributes:**
| Name | Type | Size | Required | Array |
|------|------|------|----------|-------|
| doctorId | string | 100 | ✓ | ✗ |
| patientId | string | 100 | ✓ | ✗ |
| date | datetime | - | ✓ | ✗ |
| slot | string | 50 | ✓ | ✗ |
| status | enum | - | ✓ | ✗ |
| symptoms | string | 1000 | ✗ | ✗ |
| notes | string | 2000 | ✗ | ✗ |
| createdAt | datetime | - | ✓ | ✗ |

**Enum Values for `status`:** `pending`, `confirmed`, `completed`, `cancelled`

**Indexes:**
- `doctorId_date` (key, multiple: doctorId, date, DESC)
- `patientId_status` (key, multiple: patientId, status, DESC)

**Permissions:**
- Create: `users`
- Read: `user:[DOCTOR_ID]`, `user:[PATIENT_ID]`
- Update: `user:[DOCTOR_ID]`
- Delete: `user:[PATIENT_ID]`

---

### Collection 5: `prescriptions`

**Attributes:**
| Name | Type | Size | Required | Array |
|------|------|------|----------|-------|
| appointmentId | string | 100 | ✓ | ✗ |
| doctorId | string | 100 | ✓ | ✗ |
| patientId | string | 100 | ✓ | ✗ |
| diagnosis | string | 1000 | ✓ | ✗ |
| medicines | string | 10000 | ✓ | ✗ |
| tests | string | 100 | ✗ | ✓ |
| advice | string | 2000 | ✗ | ✗ |
| followUpDate | datetime | - | ✗ | ✗ |
| pdfFileId | string | 100 | ✗ | ✗ |
| createdAt | datetime | - | ✓ | ✗ |

**Indexes:**
- `appointmentId` (key, unique, ASC)
- `patientId` (key, ASC)

**Permissions:**
- Create: `user:[DOCTOR_ID]`
- Read: `user:[DOCTOR_ID]`, `user:[PATIENT_ID]`
- Update: `user:[DOCTOR_ID]`
- Delete: None

---

### Collection 6: `messages`

**Attributes:**
| Name | Type | Size | Required | Array |
|------|------|------|----------|-------|
| conversationId | string | 200 | ✓ | ✗ |
| senderId | string | 100 | ✓ | ✗ |
| receiverId | string | 100 | ✓ | ✗ |
| message | string | 5000 | ✓ | ✗ |
| attachmentId | string | 100 | ✗ | ✗ |
| read | boolean | - | ✓ | ✗ |
| createdAt | datetime | - | ✓ | ✗ |

**Indexes:**
- `conversationId_date` (key, multiple: conversationId, createdAt, DESC)

**Permissions:**
- Create: `users`
- Read: `user:[SENDER_ID]`, `user:[RECEIVER_ID]`
- Update: `user:[RECEIVER_ID]`
- Delete: None

---

### Collection 7: `reviews`

**Attributes:**
| Name | Type | Size | Required | Array |
|------|------|------|----------|-------|
| doctorId | string | 100 | ✓ | ✗ |
| patientId | string | 100 | ✓ | ✗ |
| appointmentId | string | 100 | ✓ | ✗ |
| rating | integer | - | ✓ | ✗ |
| comment | string | 2000 | ✗ | ✗ |
| createdAt | datetime | - | ✓ | ✗ |

**Indexes:**
- `doctorId_date` (key, multiple: doctorId, createdAt, DESC)

**Permissions:**
- Create: `users`
- Read: `any`
- Update: None
- Delete: None

---

### Collection 8: `health_records`

**Attributes:**
| Name | Type | Size | Required | Array |
|------|------|------|----------|-------|
| patientId | string | 100 | ✓ | ✗ |
| type | enum | - | ✓ | ✗ |
| title | string | 200 | ✓ | ✗ |
| description | string | 1000 | ✗ | ✗ |
| date | datetime | - | ✓ | ✗ |
| fileId | string | 100 | ✗ | ✗ |
| doctorId | string | 100 | ✗ | ✗ |
| appointmentId | string | 100 | ✗ | ✗ |

**Enum Values for `type`:** `checkup`, `prescription`, `lab_report`, `xray`

**Indexes:**
- `patientId_date` (key, multiple: patientId, date, DESC)

**Permissions:**
- Create: `users`
- Read: `user:[PATIENT_ID]`
- Update: `user:[PATIENT_ID]`
- Delete: `user:[PATIENT_ID]`

---

## Step 3: Create Storage Buckets

### Bucket 1: `medical_files`
- Max File Size: 50MB
- Allowed File Extensions: `pdf`, `jpg`, `jpeg`, `png`, `doc`, `docx`
- Encryption: Enabled
- Permissions:
  - Create: `users`
  - Read: `user:[OWNER_ID]`
  - Delete: `user:[OWNER_ID]`

### Bucket 2: `profile_photos`
- Max File Size: 5MB
- Allowed File Extensions: `jpg`, `jpeg`, `png`
- Permissions:
  - Create: `users`
  - Read: `any`
  - Delete: `user:[OWNER_ID]`

### Bucket 3: `doctor_licenses`
- Max File Size: 10MB
- Allowed File Extensions: `pdf`, `jpg`, `jpeg`, `png`
- Encryption: Enabled
- Permissions:
  - Create: `users`
  - Read: `admin` (verification only)
  - Delete: None

---

## Step 4: Test Connection

Run this code in your app to verify setup:

```typescript
import { databases } from '@/lib/appwrite';
import { DATABASE_ID } from '@/lib/config';

async function testConnection() {
  try {
    const db = await databases.get(DATABASE_ID);
    console.log('✅ Database connected:', db.name);
  } catch (error) {
    console.error('❌ Connection failed:', error);
  }
}
```

---

## Next Steps

1. ✅ Create all collections with proper attributes
2. ✅ Set up storage buckets
3. ✅ Configure permissions
4. ⏳ Implement authentication flow
5. ⏳ Build UI components
