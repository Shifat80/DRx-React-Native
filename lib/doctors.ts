import { databases, ID } from "./appwrite";
import { DATABASE_ID, COLLECTIONS } from "./config";
import type { DoctorProfile, DoctorAvailability } from "@/types/models";
import { Query } from "appwrite";

/**
 * Doctor Service
 */

// Create doctor profile
export async function createDoctorProfile(
    userId: string,
    data: {
        designation: string;
        category: string;
        hospitalName: string;
        hospitalAddress: string;
        experience: number;
        licenseNumber: string;
        specialization?: string[];
        availability?: string;
    }
) {
    try {
        const doctorProfile = await databases.createDocument(
            DATABASE_ID,
            COLLECTIONS.DOCTOR_PROFILE,
            userId,
            {
                userId,
                designation: data.designation,
                category: data.category,
                hospitalName: data.hospitalName,
                hospitalAddress: data.hospitalAddress,
                experience: data.experience,
                licenseNumber: data.licenseNumber,
            }
        );
        return doctorProfile as unknown as DoctorProfile;
    } catch (error) {
        console.error("Error creating doctor profile:", error);
        throw error;
    }
}

// Get doctor profile
export async function getDoctorProfile(userId: string): Promise<DoctorProfile | null> {
    try {
        const profile = await databases.getDocument(
            DATABASE_ID,
            COLLECTIONS.DOCTOR_PROFILE,
            userId
        );
        return profile as unknown as DoctorProfile;
    } catch (error) {
        console.error("Error fetching doctor profile:", error);
        return null;
    }
}

// Update doctor profile
export async function updateDoctorProfile(
    userId: string,
    data: Partial<DoctorProfile>
) {
    try {
        const updatedProfile = await databases.updateDocument(
            DATABASE_ID,
            COLLECTIONS.DOCTOR_PROFILE,
            userId,
            data
        );
        return updatedProfile as unknown as DoctorProfile;
    } catch (error) {
        console.error("Error updating doctor profile:", error);
        throw error;
    }
}

// Search doctors
export async function searchDoctors(filters?: {
    specialization?: string;
    category?: string;
}) {
    try {
        const queries: any[] = [];

        if (filters?.specialization) {
            queries.push(Query.search("category", filters.specialization));
        }

        if (filters?.category) {
            queries.push(Query.equal("category", filters.category));
        }

        const response = await databases.listDocuments(
            DATABASE_ID,
            COLLECTIONS.DOCTOR_PROFILE,
            queries
        );

        return response.documents as unknown as DoctorProfile[];
    } catch (error) {
        console.error("Error searching doctors:", error);
        return []; // Return empty array instead of throwing
    }
}

// Get top-rated doctors (returns all doctors for now)
export async function getTopRatedDoctors(limit: number = 10) {
    try {
        const response = await databases.listDocuments(
            DATABASE_ID,
            COLLECTIONS.DOCTOR_PROFILE,
            [
                Query.limit(limit),
            ]
        );

        return response.documents as unknown as DoctorProfile[];
    } catch (error) {
        console.error("Error fetching top doctors:", error);
        return []; // Return empty array instead of throwing
    }
}

// Update doctor availability
export async function updateDoctorAvailability(
    userId: string,
    availability: DoctorAvailability
) {
    try {
        const updatedProfile = await databases.updateDocument(
            DATABASE_ID,
            COLLECTIONS.DOCTOR_PROFILE,
            userId,
            { availability }
        );
        return updatedProfile;
    } catch (error) {
        console.error("Error updating availability:", error);
        throw error;
    }
}

// Get doctors by specialization
export async function getDoctorsBySpecialization(specialization: string) {
    try {
        const response = await databases.listDocuments(
            DATABASE_ID,
            COLLECTIONS.DOCTOR_PROFILE,
            [
                Query.equal("verified", true),
                Query.search("specialization", specialization),
                Query.orderDesc("rating"),
            ]
        );

        return response.documents as unknown as DoctorProfile[];
    } catch (error) {
        console.error("Error fetching doctors by specialization:", error);
        throw error;
    }
}
