import { databases, ID } from "./appwrite";
import { DATABASE_ID, COLLECTIONS } from "./config";
import { storage } from "./appwrite";
import { BUCKETS } from "./config";
import { Query } from "appwrite";

/**
 * Health Records Service
 */

export interface HealthRecord {
    $id: string;
    patientId: string;
    title: string;
    type: "lab_report" | "prescription" | "checkup" | "imaging" | "other";
    fileId?: string;
    notes?: string;
    date: string;
    createdAt: string;
}

// Create health record
export async function createHealthRecord(data: {
    patientId: string;
    title: string;
    type: HealthRecord["type"];
    fileId?: string;
    notes?: string;
    date: string;
}) {
    try {
        const record = await databases.createDocument(
            DATABASE_ID,
            COLLECTIONS.HEALTH_RECORDS,
            ID.unique(),
            {
                ...data,
                createdAt: new Date().toISOString(),
            }
        );
        return record as unknown as HealthRecord;
    } catch (error) {
        console.error("Error creating health record:", error);
        throw error;
    }
}

// Get patient's health records
export async function getPatientHealthRecords(patientId: string) {
    try {
        const response = await databases.listDocuments(
            DATABASE_ID,
            COLLECTIONS.HEALTH_RECORDS,
            [
                Query.equal("patientId", patientId),
                Query.orderDesc("date"),
            ]
        );
        return response.documents as unknown as HealthRecord[];
    } catch (error) {
        console.error("Error fetching health records:", error);
        return [];
    }
}

// Delete health record
export async function deleteHealthRecord(recordId: string, fileId?: string) {
    try {
        // Delete file from storage if exists
        if (fileId) {
            try {
                await storage.deleteFile(BUCKETS.MEDICAL_FILES, fileId);
            } catch (e) {
                console.warn("Could not delete file:", e);
            }
        }

        await databases.deleteDocument(
            DATABASE_ID,
            COLLECTIONS.HEALTH_RECORDS,
            recordId
        );
    } catch (error) {
        console.error("Error deleting health record:", error);
        throw error;
    }
}

// Get file URL for health record
export function getHealthRecordFileUrl(fileId: string): string {
    if (!fileId) return "";
    return `https://nyc.cloud.appwrite.io/v1/storage/buckets/${BUCKETS.MEDICAL_FILES}/files/${fileId}/view?project=69524e2e001dbd3bd160`;
}
