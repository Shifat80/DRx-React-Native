import { databases, ID } from "./appwrite";
import { DATABASE_ID, COLLECTIONS } from "./config";
import type { PatientProfile } from "@/types/models";

/**
 * Patient Service
 */

// Create patient profile
export async function createPatientProfile(
    userId: string,
    data: {
        age: number;
        gender: "male" | "female" | "other";
        bloodGroup: string;
        emergencyContact: string;
        chronicConditions?: string[];
        allergies?: string[];
    }
) {
    try {
        const patientProfile = await databases.createDocument(
            DATABASE_ID,
            COLLECTIONS.PATIENT_PROFILE,
            userId,
            {
                userId,
                age: data.age,
                gender: data.gender,
                bloodGroup: data.bloodGroup,
                emergencyContact: data.emergencyContact,
            }
        );
        return patientProfile as unknown as PatientProfile;
    } catch (error) {
        console.error("Error creating patient profile:", error);
        throw error;
    }
}

// Get patient profile
export async function getPatientProfile(userId: string): Promise<PatientProfile | null> {
    try {
        const profile = await databases.getDocument(
            DATABASE_ID,
            COLLECTIONS.PATIENT_PROFILE,
            userId
        );
        return profile as unknown as PatientProfile;
    } catch (error) {
        console.error("Error fetching patient profile:", error);
        return null;
    }
}

// Update patient profile
export async function updatePatientProfile(
    userId: string,
    data: Partial<PatientProfile>
) {
    try {
        const updatedProfile = await databases.updateDocument(
            DATABASE_ID,
            COLLECTIONS.PATIENT_PROFILE,
            userId,
            data
        );
        return updatedProfile as unknown as PatientProfile;
    } catch (error) {
        console.error("Error updating patient profile:", error);
        throw error;
    }
}
