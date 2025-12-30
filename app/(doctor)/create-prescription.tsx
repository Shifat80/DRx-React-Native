import { useState, useEffect } from "react";
import { View, Text, ScrollView, TextInput, TouchableOpacity, Alert, ActivityIndicator } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { getCurrentUser, getUserProfile } from "@/lib/auth";
import { getAppointment, updateAppointmentStatus } from "@/lib/appointments";
import { createPrescription } from "@/lib/prescriptions";
import type { Appointment, UserProfile } from "@/types/models";

interface Medicine {
    name: string;
    dosage: string;
    duration: string;
    instructions: string;
}

export default function CreatePrescriptionScreen() {
    const { appointmentId } = useLocalSearchParams<{ appointmentId: string }>();
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [appointment, setAppointment] = useState<Appointment | null>(null);
    const [patient, setPatient] = useState<UserProfile | null>(null);

    // Form state
    const [diagnosis, setDiagnosis] = useState("");
    const [medicines, setMedicines] = useState<Medicine[]>([
        { name: "", dosage: "", duration: "", instructions: "" }
    ]);
    const [tests, setTests] = useState("");
    const [advice, setAdvice] = useState("");
    const [followUpDate, setFollowUpDate] = useState("");

    useEffect(() => {
        loadData();
    }, [appointmentId]);

    const loadData = async () => {
        if (!appointmentId) return;

        try {
            const apt = await getAppointment(appointmentId);
            setAppointment(apt);

            if (apt?.patientId) {
                const patientProfile = await getUserProfile(apt.patientId);
                setPatient(patientProfile);
            }
        } catch (error) {
            console.error("Error loading data:", error);
        } finally {
            setLoading(false);
        }
    };

    const addMedicine = () => {
        setMedicines([...medicines, { name: "", dosage: "", duration: "", instructions: "" }]);
    };

    const removeMedicine = (index: number) => {
        if (medicines.length > 1) {
            setMedicines(medicines.filter((_, i) => i !== index));
        }
    };

    const updateMedicine = (index: number, field: keyof Medicine, value: string) => {
        const updated = [...medicines];
        updated[index][field] = value;
        setMedicines(updated);
    };

    const handleSave = async () => {
        if (!diagnosis.trim()) {
            Alert.alert("Required", "Please enter a diagnosis");
            return;
        }

        if (!medicines.some((m) => m.name.trim())) {
            Alert.alert("Required", "Please add at least one medicine");
            return;
        }

        const user = await getCurrentUser();
        if (!user || !appointment) return;

        setSaving(true);
        try {
            await createPrescription({
                appointmentId: appointment.$id,
                doctorId: user.$id,
                patientId: appointment.patientId,
                diagnosis,
                medicines: medicines.filter((m) => m.name.trim()),
                tests: tests.trim() ? tests.split(",").map((t) => t.trim()) : [],
                advice,
                followUpDate: followUpDate || undefined,
            });

            // Mark appointment as completed
            await updateAppointmentStatus(appointment.$id, "completed");

            Alert.alert("Success", "Prescription created successfully!", [
                { text: "OK", onPress: () => router.back() },
            ]);
        } catch (error: any) {
            console.error("Error creating prescription:", error);
            Alert.alert("Error", error.message || "Failed to create prescription");
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <View className="flex-1 bg-gray-50 items-center justify-center">
                <ActivityIndicator size="large" color="#2563eb" />
            </View>
        );
    }

    return (
        <View className="flex-1 bg-gray-50">
            {/* Header */}
            <View className="bg-white p-4 border-b border-gray-200 flex-row items-center">
                <TouchableOpacity onPress={() => router.back()}>
                    <Ionicons name="arrow-back" size={24} color="#374151" />
                </TouchableOpacity>
                <Text className="text-xl font-bold text-gray-900 ml-4">Create Prescription</Text>
            </View>

            <ScrollView className="flex-1 p-4">
                {/* Patient Info */}
                <View className="bg-white rounded-xl p-4 border border-gray-100 mb-4">
                    <Text className="text-sm text-gray-500 mb-1">Patient</Text>
                    <Text className="text-lg font-bold text-gray-900">
                        {patient?.name || "Patient"}
                    </Text>
                    <Text className="text-gray-500">
                        Appointment: {appointment?.date} at {appointment?.slot}
                    </Text>
                </View>

                {/* Diagnosis */}
                <View className="bg-white rounded-xl p-4 border border-gray-100 mb-4">
                    <Text className="text-sm font-medium text-gray-700 mb-2">Diagnosis *</Text>
                    <TextInput
                        className="border border-gray-300 rounded-lg px-4 py-3"
                        placeholder="Enter diagnosis..."
                        value={diagnosis}
                        onChangeText={setDiagnosis}
                        multiline
                    />
                </View>

                {/* Medicines */}
                <View className="bg-white rounded-xl p-4 border border-gray-100 mb-4">
                    <View className="flex-row items-center justify-between mb-3">
                        <Text className="text-lg font-bold text-gray-900">Medicines</Text>
                        <TouchableOpacity
                            className="bg-blue-100 px-3 py-1 rounded-lg flex-row items-center"
                            onPress={addMedicine}
                        >
                            <Ionicons name="add" size={16} color="#2563eb" />
                            <Text className="text-blue-600 font-medium ml-1">Add</Text>
                        </TouchableOpacity>
                    </View>

                    {medicines.map((med, index) => (
                        <View key={index} className="border border-gray-200 rounded-lg p-3 mb-3">
                            <View className="flex-row items-center justify-between mb-2">
                                <Text className="text-sm font-medium text-gray-700">Medicine {index + 1}</Text>
                                {medicines.length > 1 && (
                                    <TouchableOpacity onPress={() => removeMedicine(index)}>
                                        <Ionicons name="trash-outline" size={18} color="#ef4444" />
                                    </TouchableOpacity>
                                )}
                            </View>

                            <TextInput
                                className="border border-gray-300 rounded-lg px-3 py-2 mb-2"
                                placeholder="Medicine name"
                                value={med.name}
                                onChangeText={(v) => updateMedicine(index, "name", v)}
                            />

                            <View className="flex-row gap-2 mb-2">
                                <TextInput
                                    className="flex-1 border border-gray-300 rounded-lg px-3 py-2"
                                    placeholder="Dosage"
                                    value={med.dosage}
                                    onChangeText={(v) => updateMedicine(index, "dosage", v)}
                                />
                                <TextInput
                                    className="flex-1 border border-gray-300 rounded-lg px-3 py-2"
                                    placeholder="Duration"
                                    value={med.duration}
                                    onChangeText={(v) => updateMedicine(index, "duration", v)}
                                />
                            </View>

                            <TextInput
                                className="border border-gray-300 rounded-lg px-3 py-2"
                                placeholder="Instructions (e.g., After meals)"
                                value={med.instructions}
                                onChangeText={(v) => updateMedicine(index, "instructions", v)}
                            />
                        </View>
                    ))}
                </View>

                {/* Tests */}
                <View className="bg-white rounded-xl p-4 border border-gray-100 mb-4">
                    <Text className="text-sm font-medium text-gray-700 mb-2">Tests (comma separated)</Text>
                    <TextInput
                        className="border border-gray-300 rounded-lg px-4 py-3"
                        placeholder="e.g., CBC, Lipid Profile"
                        value={tests}
                        onChangeText={setTests}
                    />
                </View>

                {/* Advice */}
                <View className="bg-white rounded-xl p-4 border border-gray-100 mb-4">
                    <Text className="text-sm font-medium text-gray-700 mb-2">Advice</Text>
                    <TextInput
                        className="border border-gray-300 rounded-lg px-4 py-3"
                        placeholder="General advice for patient..."
                        value={advice}
                        onChangeText={setAdvice}
                        multiline
                    />
                </View>

                {/* Follow-up */}
                <View className="bg-white rounded-xl p-4 border border-gray-100 mb-4">
                    <Text className="text-sm font-medium text-gray-700 mb-2">Follow-up Date</Text>
                    <TextInput
                        className="border border-gray-300 rounded-lg px-4 py-3"
                        placeholder="e.g., After 2 weeks"
                        value={followUpDate}
                        onChangeText={setFollowUpDate}
                    />
                </View>

                {/* Save Button */}
                <TouchableOpacity
                    className={`rounded-xl py-4 flex-row items-center justify-center mb-8 ${saving ? "bg-blue-400" : "bg-blue-600"
                        }`}
                    onPress={handleSave}
                    disabled={saving}
                >
                    {saving ? (
                        <ActivityIndicator color="white" />
                    ) : (
                        <>
                            <Ionicons name="checkmark-circle" size={22} color="white" />
                            <Text className="text-white font-bold text-lg ml-2">Save Prescription</Text>
                        </>
                    )}
                </TouchableOpacity>
            </ScrollView>
        </View>
    );
}
