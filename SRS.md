# Software Requirements Specification (SRS)

## 1. Introduction

### 1.1 Purpose

This document describes the functional and non-functional requirements for an **Android-based Doctor–Patient Social Platform**. The app enables doctors and patients to register, interact, manage health records, and discover medical professionals based on specialization, ratings, and availability.

### 1.2 Scope

The system will act as a **secure digital healthcare networking platform** where:

* Patients can maintain and share their medical history.
* Doctors can view patient records (with consent), manage prescriptions, and build a professional profile.
* Users can search and connect based on medical needs.

The app is intended for use by clinics, individual doctors, and patients.

### 1.3 Definitions & Acronyms

* **SRS**: Software Requirements Specification
* **PHR**: Personal Health Record
* **RBAC**: Role-Based Access Control
* **HIPAA-like Compliance**: Health data privacy standards (adapted locally)

---

## 2. Overall Description

### 2.1 Product Perspective

The system is a standalone **Android mobile application** with a cloud-based backend (e.g., Firebase / Node.js + MongoDB).

### 2.2 User Classes

1. **Patient** – Can search doctors, manage health records, view prescriptions
2. **Doctor** – Can manage profile, view patient history, issue prescriptions
3. **Admin (Future Scope)** – Moderation, verification, analytics

### 2.3 Operating Environment

* Android OS (Android 9+)
* Backend: REST APIs
* Database: Cloud-based

### 2.4 Assumptions & Constraints

* Internet connection required
* Compliance with local medical data laws
* Doctors must be verified before public listing

---

## 3. Functional Requirements

### 3.1 Authentication & Registration

#### 3.1.1 User Registration

* Users can register as **Doctor** or **Patient**
* Email/Phone-based authentication
* OTP verification

#### 3.1.2 Doctor Verification

* Upload medical license
* Admin or automated verification process

---

### 3.2 Patient Module

#### 3.2.1 Patient Profile Management

* Name, age, gender
* Blood group
* Chronic conditions
* Emergency contact

#### 3.2.2 Health Records Management

* Upload/view:

  * Previous checkups
  * Prescriptions
  * Lab reports
* Records organized chronologically

#### 3.2.3 Doctor Search & Discovery

* Search doctors by:

  * Name
  * Specialization
  * Category (e.g., Cardiologist, Dermatologist)
* Sort by:

  * Rating
  * Experience
  * Number of patients handled

---

### 3.3 Doctor Module

#### 3.3.1 Doctor Profile

* Full name
* Designation
* Specialization(s)
* Years of experience
* Total patients handled
* Ratings & reviews
* Clinic/Hospital affiliation

#### 3.3.2 Patient Record Access

* View patient medical history **only with patient consent**
* Access previous prescriptions and reports

#### 3.3.3 Prescription Management (Enhanced)

* Doctor can create prescriptions for each patient
* Prescription includes:

  * Patient details (name, age, gender)
  * Diagnosis
  * Medicine name, dosage, duration
  * Tests/advice
  * Follow-up date
* Each prescription is linked to a specific appointment

#### 3.3.4 Prescription PDF Generation

* System generates a **downloadable PDF prescription**
* Prescription layout follows a **standard medical prescription pad design**:

  * Doctor name, designation at the top
  * Hospital/clinic name & logo
  * Contact information
  * "Rx" symbol clearly visible
  * Structured sections for medicines and advice
  * Doctor signature (digital)
* Patients can download and share the prescription PDF

---

### 3.4 Review & Rating System

* Patients can rate doctors (1–5 stars)
* Patients can leave textual reviews
* Average rating visible on doctor profile

---

### 3.5 Social & Interaction Features (Suggested Enhancement)

* Follow doctors
* Health posts by doctors (tips, awareness)
* Comment & like system (optional)

---

### 3.6 Appointment Booking System (New Requirement)

#### 3.6.1 Doctor Availability Management

* Doctors can set:

  * Available days
  * Time slots
  * Consultation duration
* Doctors can mark unavailable dates

#### 3.6.2 Online Appointment Booking (Patient)

* Patients can:

  * View doctor availability
  * Book appointments for a specific date & time
  * Cancel or reschedule appointments

#### 3.6.3 Appointment Status

* Pending
* Confirmed
* Completed
* Cancelled

#### 3.6.4 Notifications

* Appointment confirmation notification
* Reminder notification before appointment

---

## 4. Non-Functional Requirements

### 4.1 Security

* End-to-end encryption for medical data
* RBAC (Doctor vs Patient access)
* Secure cloud storage

### 4.2 Performance

* API response time < 2 seconds
* Scalable to thousands of users

### 4.3 Usability

* Simple UI for non-technical users
* Accessibility-friendly design

### 4.4 Reliability

* 99% uptime
* Regular backups

---

## 5. Data Requirements

### 5.1 Core Entities

* User
* DoctorProfile
* PatientProfile
* HealthRecord
* Prescription
* Review

---

## 6. System Architecture (High-Level)

### 6.1 Technology Stack (Customized for Appwrite)

* **Frontend**: React Native (Expo) + TypeScript
* **Styling**: NativeWind (Tailwind CSS)
* **Backend (BaaS)**: Appwrite (Premium Account)
* **Authentication**: Appwrite Auth (Email/Phone/OTP)
* **Database**: Appwrite Databases
* **File Storage**: Appwrite Storage (Prescriptions, Reports)
* **Realtime**: Appwrite Realtime (Chat, Notifications)
* **PDF Generation**: Appwrite Functions

---

### 6.2 Core Appwrite Services Usage

* **Auth** → Doctor / Patient login & RBAC
* **Databases** → Profiles, Appointments, Prescriptions
* **Storage** → Prescription PDFs, medical reports
* **Functions** → Prescription PDF generation
* **Realtime** → Doctor–Patient chat & booking updates

---

## 7. Future Enhancements

* Online payment for appointments
* Video consultation
* AI-based doctor recommendation
* Wearable & IoT health data integration
* Multi-language support (Bangla / English)

---

## 8. Realtime Chat System (New Feature)

### 8.1 Doctor–Patient Chat

* One-to-one realtime chat between doctor and patient
* Chat enabled **only after appointment booking or doctor approval**

### 8.2 Chat Features

* Text messages
* File sharing (reports, images)
* Read receipts
* Online/offline status

### 8.3 Security Rules

* Messages are encrypted
* Only linked doctor–patient pairs can chat
* Chat history stored securely

---

## 9. Conclusion

* Appointment booking system
* Video consultation
* AI-based doctor recommendation
* Wearable health data integration
* Chat between doctor and patient

---

## 8. Conclusion

This SRS defines a scalable, secure, and user-friendly **Doctor–Patient Social Platform** that bridges the gap between healthcare professionals and patients while ensuring data privacy and trust.
