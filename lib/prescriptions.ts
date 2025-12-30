import { databases, ID } from "./appwrite";
import { DATABASE_ID, COLLECTIONS } from "./config";
import type { Prescription } from "@/types/models";
import { Query } from "appwrite";

/**
 * Prescription Service
 */

// Helper to safely parse JSON
function safeJsonParse(value: any, fallback: any = []) {
    if (!value) return fallback;
    if (Array.isArray(value)) return value;
    if (typeof value === 'object') return value;
    try {
        return JSON.parse(value);
    } catch {
        return fallback;
    }
}

// Transform prescription document
function transformPrescription(doc: any): Prescription {
    return {
        ...doc,
        medicines: safeJsonParse(doc.medicines, []),
        tests: Array.isArray(doc.tests) ? doc.tests : [],
    } as Prescription;
}

// Create prescription
export async function createPrescription(data: {
    appointmentId: string;
    doctorId: string;
    patientId: string;
    diagnosis: string;
    medicines: Array<{
        name: string;
        dosage: string;
        duration: string;
        instructions?: string;
    }>;
    tests?: string[];
    advice?: string;
    followUpDate?: string;
}) {
    try {
        const prescription = await databases.createDocument(
            DATABASE_ID,
            COLLECTIONS.PRESCRIPTIONS,
            ID.unique(),
            {
                appointmentId: data.appointmentId,
                doctorId: data.doctorId,
                patientId: data.patientId,
                diagnosis: data.diagnosis,
                medicines: JSON.stringify(data.medicines),
                tests: data.tests || [],
                advice: data.advice || "",
                followUpDate: data.followUpDate || "",
                createdAt: new Date().toISOString(),
            }
        );
        return transformPrescription(prescription);
    } catch (error) {
        console.error("Error creating prescription:", error);
        throw error;
    }
}

// Get prescription by ID
export async function getPrescription(prescriptionId: string): Promise<Prescription | null> {
    try {
        const prescription = await databases.getDocument(
            DATABASE_ID,
            COLLECTIONS.PRESCRIPTIONS,
            prescriptionId
        );
        return transformPrescription(prescription);
    } catch (error) {
        console.error("Error fetching prescription:", error);
        return null;
    }
}

// Get prescriptions for patient
export async function getPatientPrescriptions(patientId: string) {
    try {
        const response = await databases.listDocuments(
            DATABASE_ID,
            COLLECTIONS.PRESCRIPTIONS,
            [
                Query.equal("patientId", patientId),
                Query.orderDesc("createdAt"),
            ]
        );

        return response.documents.map(transformPrescription);
    } catch (error) {
        console.error("Error fetching patient prescriptions:", error);
        return [];
    }
}

// Get prescriptions by appointment
export async function getAppointmentPrescription(appointmentId: string): Promise<Prescription | null> {
    try {
        const response = await databases.listDocuments(
            DATABASE_ID,
            COLLECTIONS.PRESCRIPTIONS,
            [Query.equal("appointmentId", appointmentId)]
        );

        if (response.documents.length === 0) return null;
        return transformPrescription(response.documents[0]);
    } catch (error) {
        console.error("Error fetching prescription:", error);
        return null;
    }
}

// Get prescriptions by doctor
export async function getDoctorPrescriptions(doctorId: string) {
    try {
        const response = await databases.listDocuments(
            DATABASE_ID,
            COLLECTIONS.PRESCRIPTIONS,
            [
                Query.equal("doctorId", doctorId),
                Query.orderDesc("createdAt"),
            ]
        );

        return response.documents.map(transformPrescription);
    } catch (error) {
        console.error("Error fetching doctor prescriptions:", error);
        return [];
    }
}
