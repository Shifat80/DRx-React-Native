// User Types
export type UserRole = "patient" | "doctor";

export interface UserProfile {
    $id: string;
    userId: string;
    role: UserRole;
    name: string;
    phone: string;
    photo?: string;
    createdAt: string;
    updatedAt: string;
}

// Doctor Types
export type Specialization =
    | "Cardiologist"
    | "Dermatologist"
    | "Pediatrician"
    | "Orthopedic"
    | "Neurologist"
    | "Gynecologist"
    | "Psychiatrist"
    | "General Physician"
    | "ENT Specialist"
    | "Ophthalmologist";

export interface DoctorAvailability {
    monday?: string[];
    tuesday?: string[];
    wednesday?: string[];
    thursday?: string[];
    friday?: string[];
    saturday?: string[];
    sunday?: string[];
}

export interface DoctorProfile {
    $id: string;
    userId: string;
    designation: string;
    specialization: Specialization[];
    category: Specialization;
    hospitalName: string;
    hospitalAddress: string;
    experience: number;
    totalPatients: number;
    rating: number;
    verified: boolean;
    licenseNumber: string;
    licenseDocument?: string;
    availability: DoctorAvailability;
}

// Patient Types
export type Gender = "male" | "female" | "other";
export type BloodGroup = "A+" | "A-" | "B+" | "B-" | "AB+" | "AB-" | "O+" | "O-";

export interface EmergencyContact {
    name: string;
    phone: string;
    relation: string;
}

export interface PatientProfile {
    $id: string;
    userId: string;
    age: number;
    gender: Gender;
    bloodGroup: BloodGroup;
    chronicConditions?: string[];
    allergies?: string[];
    emergencyContact: EmergencyContact;
}

// Appointment Types
export type AppointmentStatus = "pending" | "confirmed" | "completed" | "cancelled";

export interface Appointment {
    $id: string;
    doctorId: string;
    patientId: string;
    date: string;
    slot: string;
    status: AppointmentStatus;
    symptoms?: string;
    notes?: string;
    createdAt: string;
}

// Prescription Types
export interface Medicine {
    name: string;
    dosage: string;
    duration: string;
    frequency: string;
}

export interface Prescription {
    $id: string;
    appointmentId: string;
    doctorId: string;
    patientId: string;
    diagnosis: string;
    medicines: Medicine[];
    tests?: string[];
    advice?: string;
    followUpDate?: string;
    pdfFileId?: string;
    createdAt: string;
}

// Message Types
export interface Message {
    $id: string;
    conversationId: string;
    senderId: string;
    receiverId: string;
    message: string;
    attachmentId?: string;
    read: boolean;
    createdAt: string;
}

// Review Types
export interface Review {
    $id: string;
    doctorId: string;
    patientId: string;
    appointmentId: string;
    rating: number;
    comment: string;
    createdAt: string;
}

// Health Record Types
export type HealthRecordType = "checkup" | "prescription" | "lab_report" | "xray";

export interface HealthRecord {
    $id: string;
    patientId: string;
    type: HealthRecordType;
    title: string;
    description?: string;
    date: string;
    fileId?: string;
    doctorId?: string;
    appointmentId?: string;
}

// Auth Types
export interface LoginCredentials {
    email: string;
    password: string;
}

export interface RegisterData {
    name: string;
    email: string;
    phone: string;
    password: string;
    role: UserRole;
}
