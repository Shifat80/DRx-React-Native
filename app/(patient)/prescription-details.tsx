import { useState, useEffect } from "react";
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Alert, Platform } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { getUserProfile } from "@/lib/auth";
import { getPrescription } from "@/lib/prescriptions";
import { getDoctorProfile } from "@/lib/doctors";
import type { Prescription, UserProfile, DoctorProfile } from "@/types/models";

export default function PrescriptionDetailsScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [generating, setGenerating] = useState(false);
    const [prescription, setPrescription] = useState<Prescription | null>(null);
    const [doctor, setDoctor] = useState<UserProfile | null>(null);
    const [doctorProfile, setDoctorProfile] = useState<DoctorProfile | null>(null);

    useEffect(() => {
        loadPrescription();
    }, [id]);

    const loadPrescription = async () => {
        if (!id) return;

        try {
            const presc = await getPrescription(id);
            setPrescription(presc);

            if (presc?.doctorId) {
                const [docUser, docProfile] = await Promise.all([
                    getUserProfile(presc.doctorId),
                    getDoctorProfile(presc.doctorId),
                ]);
                setDoctor(docUser);
                setDoctorProfile(docProfile);
            }
        } catch (error) {
            console.error("Error loading prescription:", error);
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (dateStr: string) => {
        return new Date(dateStr).toLocaleDateString("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric",
            year: "numeric",
        });
    };

    const generatePdfHtml = () => {
        const medicines = Array.isArray(prescription?.medicines) ? prescription.medicines : [];
        const tests = Array.isArray(prescription?.tests) ? prescription.tests : [];

        return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <style>
        body { font-family: Arial, sans-serif; margin: 0; padding: 20px; color: #333; }
        .header { text-align: center; border-bottom: 2px solid #2563eb; padding-bottom: 20px; margin-bottom: 20px; }
        .doctor-name { font-size: 24px; font-weight: bold; color: #2563eb; margin: 0; }
        .doctor-info { color: #666; margin: 5px 0; }
        .rx-symbol { font-size: 40px; color: #2563eb; margin: 20px 0; }
        .section { margin-bottom: 20px; }
        .section-title { font-size: 16px; font-weight: bold; color: #374151; border-bottom: 1px solid #e5e7eb; padding-bottom: 5px; margin-bottom: 10px; }
        .medicine-item { background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 12px; margin-bottom: 10px; }
        .medicine-name { font-weight: bold; font-size: 14px; color: #166534; }
        .medicine-details { color: #666; font-size: 12px; margin-top: 5px; }
        .test-badge { display: inline-block; background: #f3e8ff; color: #7c3aed; padding: 5px 12px; border-radius: 15px; margin: 3px; font-size: 12px; }
        .advice-box { background: #fffbeb; border: 1px solid #fde68a; padding: 12px; border-radius: 8px; }
        .followup-box { background: #fef3c7; border: 1px solid #fcd34d; padding: 12px; border-radius: 8px; margin-top: 20px; }
        .footer { margin-top: 40px; text-align: right; border-top: 1px solid #e5e7eb; padding-top: 20px; }
        .signature-line { margin-top: 40px; border-top: 1px solid #333; width: 200px; margin-left: auto; }
        .date { color: #666; font-size: 12px; margin-top: 20px; }
    </style>
</head>
<body>
    <div class="header">
        <p class="doctor-name">Dr. ${doctor?.name || "Doctor"}</p>
        <p class="doctor-info">${doctorProfile?.designation || "Physician"}</p>
        <p class="doctor-info">${doctorProfile?.hospitalName || ""}</p>
        ${doctorProfile?.hospitalAddress ? `<p class="doctor-info">${doctorProfile.hospitalAddress}</p>` : ""}
    </div>

    <div class="rx-symbol">℞</div>

    <div class="section">
        <div class="section-title">Diagnosis</div>
        <p>${prescription?.diagnosis || "N/A"}</p>
    </div>

    <div class="section">
        <div class="section-title">Medicines</div>
        ${medicines.map((med: any) => `
            <div class="medicine-item">
                <div class="medicine-name">${med.name}</div>
                <div class="medicine-details">
                    <strong>Dosage:</strong> ${med.dosage} &nbsp;&nbsp;
                    <strong>Duration:</strong> ${med.duration}
                    ${med.instructions ? `<br><strong>Instructions:</strong> ${med.instructions}` : ""}
                </div>
            </div>
        `).join("")}
    </div>

    ${tests.length > 0 ? `
    <div class="section">
        <div class="section-title">Recommended Tests</div>
        ${tests.map((test: string) => `<span class="test-badge">${test}</span>`).join("")}
    </div>
    ` : ""}

    ${prescription?.advice ? `
    <div class="section">
        <div class="section-title">Advice</div>
        <div class="advice-box">${prescription.advice}</div>
    </div>
    ` : ""}

    ${prescription?.followUpDate ? `
    <div class="followup-box">
        <strong>📅 Follow-up:</strong> ${prescription.followUpDate}
    </div>
    ` : ""}

    <div class="footer">
        <div class="signature-line"></div>
        <p>Doctor's Signature</p>
    </div>

    <p class="date">Generated on: ${new Date().toLocaleDateString()}</p>
</body>
</html>
        `;
    };

    const handleDownload = async () => {
        if (!prescription) return;

        setGenerating(true);
        try {
            const html = generatePdfHtml();

            const { uri } = await Print.printToFileAsync({
                html,
                base64: false,
            });

            if (await Sharing.isAvailableAsync()) {
                await Sharing.shareAsync(uri, {
                    mimeType: "application/pdf",
                    dialogTitle: "Prescription PDF",
                });
            } else {
                Alert.alert("Success", `PDF saved to: ${uri}`);
            }
        } catch (error: any) {
            console.error("PDF generation error:", error);
            Alert.alert("Error", error.message || "Failed to generate PDF");
        } finally {
            setGenerating(false);
        }
    };

    if (loading) {
        return (
            <View className="flex-1 bg-gray-50 items-center justify-center">
                <ActivityIndicator size="large" color="#2563eb" />
            </View>
        );
    }

    if (!prescription) {
        return (
            <View className="flex-1 bg-gray-50 items-center justify-center p-4">
                <Text className="text-gray-600">Prescription not found</Text>
                <TouchableOpacity
                    className="mt-4 bg-blue-600 px-6 py-3 rounded-lg"
                    onPress={() => router.back()}
                >
                    <Text className="text-white font-semibold">Go Back</Text>
                </TouchableOpacity>
            </View>
        );
    }

    const medicines = Array.isArray(prescription.medicines) ? prescription.medicines : [];
    const tests = Array.isArray(prescription.tests) ? prescription.tests : [];

    return (
        <View className="flex-1 bg-gray-50">
            {/* Header */}
            <View className="bg-white p-4 border-b border-gray-200 flex-row items-center justify-between">
                <View className="flex-row items-center">
                    <TouchableOpacity onPress={() => router.back()}>
                        <Ionicons name="arrow-back" size={24} color="#374151" />
                    </TouchableOpacity>
                    <Text className="text-xl font-bold text-gray-900 ml-4">Prescription</Text>
                </View>
                <TouchableOpacity
                    className="bg-blue-100 px-3 py-2 rounded-lg flex-row items-center"
                    onPress={handleDownload}
                    disabled={generating}
                >
                    {generating ? (
                        <ActivityIndicator size="small" color="#2563eb" />
                    ) : (
                        <>
                            <Ionicons name="download-outline" size={18} color="#2563eb" />
                            <Text className="text-blue-600 font-medium ml-1">PDF</Text>
                        </>
                    )}
                </TouchableOpacity>
            </View>

            <ScrollView className="flex-1 p-4">
                {/* Header Card */}
                <View className="bg-white rounded-xl p-4 border border-gray-100 mb-4">
                    <View className="flex-row items-center justify-between">
                        <View>
                            <Text className="text-lg font-bold text-gray-900">
                                Dr. {doctor?.name || "Doctor"}
                            </Text>
                            <Text className="text-gray-500">
                                {formatDate(prescription.createdAt)}
                            </Text>
                        </View>
                        <View className="w-12 h-12 bg-blue-100 rounded-full items-center justify-center">
                            <Ionicons name="document-text" size={24} color="#2563eb" />
                        </View>
                    </View>
                </View>

                {/* Diagnosis */}
                <View className="bg-white rounded-xl p-4 border border-gray-100 mb-4">
                    <View className="flex-row items-center mb-3">
                        <Ionicons name="fitness" size={20} color="#6b7280" />
                        <Text className="text-lg font-bold text-gray-900 ml-2">Diagnosis</Text>
                    </View>
                    <Text className="text-gray-700 leading-6">{prescription.diagnosis}</Text>
                </View>

                {/* Medicines */}
                <View className="bg-white rounded-xl p-4 border border-gray-100 mb-4">
                    <View className="flex-row items-center mb-3">
                        <Ionicons name="medical" size={20} color="#10b981" />
                        <Text className="text-lg font-bold text-gray-900 ml-2">Medicines</Text>
                    </View>

                    {medicines.map((med: any, index: number) => (
                        <View
                            key={index}
                            className="bg-green-50 rounded-lg p-3 mb-2 border border-green-100"
                        >
                            <Text className="font-bold text-gray-900">{med.name}</Text>
                            <View className="flex-row gap-4 mt-1">
                                <View className="flex-row items-center">
                                    <Text className="text-gray-500 text-sm">Dosage:</Text>
                                    <Text className="text-gray-700 text-sm ml-1">{med.dosage}</Text>
                                </View>
                                <View className="flex-row items-center">
                                    <Text className="text-gray-500 text-sm">Duration:</Text>
                                    <Text className="text-gray-700 text-sm ml-1">{med.duration}</Text>
                                </View>
                            </View>
                            {med.instructions && (
                                <Text className="text-gray-500 text-sm mt-1">
                                    📝 {med.instructions}
                                </Text>
                            )}
                        </View>
                    ))}
                </View>

                {/* Tests */}
                {tests.length > 0 && (
                    <View className="bg-white rounded-xl p-4 border border-gray-100 mb-4">
                        <View className="flex-row items-center mb-3">
                            <Ionicons name="flask" size={20} color="#8b5cf6" />
                            <Text className="text-lg font-bold text-gray-900 ml-2">Recommended Tests</Text>
                        </View>
                        <View className="flex-row flex-wrap gap-2">
                            {tests.map((test: string, index: number) => (
                                <View key={index} className="bg-purple-50 px-3 py-1 rounded-full">
                                    <Text className="text-purple-700">{test}</Text>
                                </View>
                            ))}
                        </View>
                    </View>
                )}

                {/* Advice */}
                {prescription.advice && (
                    <View className="bg-white rounded-xl p-4 border border-gray-100 mb-4">
                        <View className="flex-row items-center mb-3">
                            <Ionicons name="bulb" size={20} color="#f59e0b" />
                            <Text className="text-lg font-bold text-gray-900 ml-2">Advice</Text>
                        </View>
                        <Text className="text-gray-700 leading-6">{prescription.advice}</Text>
                    </View>
                )}

                {/* Follow-up */}
                {prescription.followUpDate && (
                    <View className="bg-yellow-50 rounded-xl p-4 border border-yellow-100 mb-4">
                        <View className="flex-row items-center">
                            <Ionicons name="calendar" size={20} color="#f59e0b" />
                            <Text className="text-yellow-800 font-medium ml-2">
                                Follow-up: {prescription.followUpDate}
                            </Text>
                        </View>
                    </View>
                )}

                <View className="h-8" />
            </ScrollView>
        </View>
    );
}
