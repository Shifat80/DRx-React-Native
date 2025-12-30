import { databases, ID } from "./appwrite";
import { DATABASE_ID, COLLECTIONS, APPOINTMENT_STATUS } from "./config";
import type { Appointment, AppointmentStatus } from "@/types/models";
import { Query } from "appwrite";

/**
 * Appointment Service
 */

// Create appointment
export async function createAppointment(data: {
    doctorId: string;
    patientId: string;
    date: string;
    slot: string;
    symptoms?: string;
    notes?: string;
}) {
    try {
        const appointment = await databases.createDocument(
            DATABASE_ID,
            COLLECTIONS.APPOINTMENTS,
            ID.unique(),
            {
                ...data,
                status: APPOINTMENT_STATUS.PENDING,
                createdAt: new Date().toISOString(),
            }
        );
        return appointment as unknown as Appointment;
    } catch (error) {
        console.error("Error creating appointment:", error);
        throw error;
    }
}

// Get appointment by ID
export async function getAppointment(appointmentId: string): Promise<Appointment | null> {
    try {
        const appointment = await databases.getDocument(
            DATABASE_ID,
            COLLECTIONS.APPOINTMENTS,
            appointmentId
        );
        return appointment as unknown as Appointment;
    } catch (error) {
        console.error("Error fetching appointment:", error);
        return null;
    }
}

// Get patient's appointments
export async function getPatientAppointments(
    patientId: string,
    status?: AppointmentStatus
) {
    try {
        const queries = [Query.equal("patientId", patientId), Query.orderDesc("date")];

        if (status) {
            queries.push(Query.equal("status", status));
        }

        const response = await databases.listDocuments(
            DATABASE_ID,
            COLLECTIONS.APPOINTMENTS,
            queries
        );

        return response.documents as unknown as Appointment[];
    } catch (error) {
        console.error("Error fetching patient appointments:", error);
        throw error;
    }
}

// Get doctor's appointments
export async function getDoctorAppointments(
    doctorId: string,
    status?: AppointmentStatus
) {
    try {
        const queries = [Query.equal("doctorId", doctorId), Query.orderDesc("date")];

        if (status) {
            queries.push(Query.equal("status", status));
        }

        const response = await databases.listDocuments(
            DATABASE_ID,
            COLLECTIONS.APPOINTMENTS,
            queries
        );

        return response.documents as unknown as Appointment[];
    } catch (error) {
        console.error("Error fetching doctor appointments:", error);
        throw error;
    }
}

// Update appointment status
export async function updateAppointmentStatus(
    appointmentId: string,
    status: AppointmentStatus
) {
    try {
        const updatedAppointment = await databases.updateDocument(
            DATABASE_ID,
            COLLECTIONS.APPOINTMENTS,
            appointmentId,
            { status }
        );
        return updatedAppointment as unknown as Appointment;
    } catch (error) {
        console.error("Error updating appointment status:", error);
        throw error;
    }
}

// Cancel appointment
export async function cancelAppointment(appointmentId: string) {
    try {
        const updatedAppointment = await databases.updateDocument(
            DATABASE_ID,
            COLLECTIONS.APPOINTMENTS,
            appointmentId,
            { status: APPOINTMENT_STATUS.CANCELLED }
        );
        return updatedAppointment;
    } catch (error) {
        console.error("Error cancelling appointment:", error);
        throw error;
    }
}

// Get appointments for a specific date
export async function getAppointmentsByDate(
    doctorId: string,
    date: string
) {
    try {
        const response = await databases.listDocuments(
            DATABASE_ID,
            COLLECTIONS.APPOINTMENTS,
            [
                Query.equal("doctorId", doctorId),
                Query.equal("date", date),
                Query.notEqual("status", APPOINTMENT_STATUS.CANCELLED),
            ]
        );

        return response.documents as unknown as Appointment[];
    } catch (error) {
        console.error("Error fetching appointments by date:", error);
        throw error;
    }
}

// Check if slot is available
export async function isSlotAvailable(
    doctorId: string,
    date: string,
    slot: string
): Promise<boolean> {
    try {
        const response = await databases.listDocuments(
            DATABASE_ID,
            COLLECTIONS.APPOINTMENTS,
            [
                Query.equal("doctorId", doctorId),
                Query.equal("date", date),
                Query.equal("slot", slot),
                Query.notEqual("status", APPOINTMENT_STATUS.CANCELLED),
            ]
        );

        return response.documents.length === 0;
    } catch (error) {
        console.error("Error checking slot availability:", error);
        return false;
    }
}
