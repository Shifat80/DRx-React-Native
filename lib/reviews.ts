import { databases, ID } from "./appwrite";
import { DATABASE_ID, COLLECTIONS } from "./config";
import type { Review } from "@/types/models";
import { Query } from "appwrite";

/**
 * Reviews Service
 */

// Create review
export async function createReview(data: {
    doctorId: string;
    patientId: string;
    appointmentId: string;
    rating: number;
    comment?: string;
}) {
    try {
        const review = await databases.createDocument(
            DATABASE_ID,
            COLLECTIONS.REVIEWS,
            ID.unique(),
            {
                ...data,
                createdAt: new Date().toISOString(),
            }
        );
        return review as unknown as Review;
    } catch (error) {
        console.error("Error creating review:", error);
        throw error;
    }
}

// Get reviews for a doctor
export async function getDoctorReviews(doctorId: string) {
    try {
        const response = await databases.listDocuments(
            DATABASE_ID,
            COLLECTIONS.REVIEWS,
            [
                Query.equal("doctorId", doctorId),
                Query.orderDesc("createdAt"),
            ]
        );
        return response.documents as unknown as Review[];
    } catch (error) {
        console.error("Error fetching reviews:", error);
        return [];
    }
}

// Get average rating for doctor
export async function getDoctorAverageRating(doctorId: string): Promise<number> {
    try {
        const reviews = await getDoctorReviews(doctorId);
        if (reviews.length === 0) return 0;

        const total = reviews.reduce((sum, r) => sum + r.rating, 0);
        return total / reviews.length;
    } catch (error) {
        console.error("Error calculating rating:", error);
        return 0;
    }
}

// Check if patient already reviewed this appointment
export async function hasReviewed(appointmentId: string): Promise<boolean> {
    try {
        const response = await databases.listDocuments(
            DATABASE_ID,
            COLLECTIONS.REVIEWS,
            [Query.equal("appointmentId", appointmentId)]
        );
        return response.documents.length > 0;
    } catch (error) {
        console.error("Error checking review:", error);
        return false;
    }
}

// Get patient's reviews
export async function getPatientReviews(patientId: string) {
    try {
        const response = await databases.listDocuments(
            DATABASE_ID,
            COLLECTIONS.REVIEWS,
            [
                Query.equal("patientId", patientId),
                Query.orderDesc("createdAt"),
            ]
        );
        return response.documents as unknown as Review[];
    } catch (error) {
        console.error("Error fetching patient reviews:", error);
        return [];
    }
}
