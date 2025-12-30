// Appwrite Configuration Constants

// Project Configuration
export const APPWRITE_ENDPOINT = "https://nyc.cloud.appwrite.io/v1";
export const APPWRITE_PROJECT_ID = "69524e2e001dbd3bd160";

// Database
export const DATABASE_ID = "drx_main";

// Collections
export const COLLECTIONS = {
    USERS_PROFILE: "users_profile",
    DOCTOR_PROFILE: "doctor_profile",
    PATIENT_PROFILE: "patient_profile",
    APPOINTMENTS: "appointments",
    PRESCRIPTIONS: "prescriptions",
    MESSAGES: "messages",
    REVIEWS: "reviews",
    HEALTH_RECORDS: "health_records",
} as const;

// Storage Buckets
export const BUCKETS = {
    MEDICAL_FILES: "medical_files",
    PROFILE_PHOTOS: "profile_photos",
    DOCTOR_LICENSES: "doctor_licenses",
} as const;

// User Roles
export const USER_ROLES = {
    PATIENT: "patient",
    DOCTOR: "doctor",
} as const;

// Appointment Status
export const APPOINTMENT_STATUS = {
    PENDING: "pending",
    CONFIRMED: "confirmed",
    COMPLETED: "completed",
    CANCELLED: "cancelled",
} as const;

// Specializations
export const SPECIALIZATIONS = [
    "Cardiologist",
    "Dermatologist",
    "Pediatrician",
    "Orthopedic",
    "Neurologist",
    "Gynecologist",
    "Psychiatrist",
    "General Physician",
    "ENT Specialist",
    "Ophthalmologist",
] as const;

// Gender Options
export const GENDER_OPTIONS = {
    MALE: "male",
    FEMALE: "female",
    OTHER: "other",
} as const;

// Blood Groups
export const BLOOD_GROUPS = [
    "A+",
    "A-",
    "B+",
    "B-",
    "AB+",
    "AB-",
    "O+",
    "O-",
] as const;
