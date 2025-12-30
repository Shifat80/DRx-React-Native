import { useState, useEffect, useCallback } from "react";
import { View, Text, ScrollView, TouchableOpacity, RefreshControl, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { getCurrentUser, getUserProfile } from "@/lib/auth";
import { getPatientPrescriptions } from "@/lib/prescriptions";
import type { Prescription, UserProfile } from "@/types/models";

export default function PrescriptionsScreen() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
    const [doctorProfiles, setDoctorProfiles] = useState<Record<string, UserProfile>>({});

    useEffect(() => {
        loadPrescriptions();
    }, []);

    const loadPrescriptions = async () => {
        try {
            const user = await getCurrentUser();
            if (!user) return;

            const allPrescriptions = await getPatientPrescriptions(user.$id);
            setPrescriptions(allPrescriptions);

            // Load doctor profiles
            const profiles: Record<string, UserProfile> = {};
            const uniqueDoctorIds = [...new Set(allPrescriptions.map((p) => p.doctorId))];

            for (const doctorId of uniqueDoctorIds) {
                const profile = await getUserProfile(doctorId);
                if (profile) profiles[doctorId] = profile;
            }
            setDoctorProfiles(profiles);
        } catch (error) {
            console.error("Error loading prescriptions:", error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        loadPrescriptions();
    }, []);

    const formatDate = (dateStr: string) => {
        const date = new Date(dateStr);
        return date.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
        });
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
            <View className="bg-white pt-12 pb-4 px-4 border-b border-gray-200">
                <Text className="text-2xl font-bold text-gray-900">My Prescriptions</Text>
                <Text className="text-gray-500">View all your prescriptions</Text>
            </View>

            <ScrollView
                className="flex-1 p-4"
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            >
                {prescriptions.length === 0 ? (
                    <View className="items-center py-12">
                        <Ionicons name="document-text-outline" size={60} color="#d1d5db" />
                        <Text className="text-gray-500 mt-4 text-center">
                            No prescriptions yet
                        </Text>
                        <Text className="text-gray-400 text-sm text-center mt-1">
                            Prescriptions from your appointments will appear here
                        </Text>
                    </View>
                ) : (
                    prescriptions.map((prescription) => {
                        const doctor = doctorProfiles[prescription.doctorId];
                        const medicines = Array.isArray(prescription.medicines)
                            ? prescription.medicines
                            : [];

                        return (
                            <TouchableOpacity
                                key={prescription.$id}
                                className="bg-white rounded-xl p-4 mb-3 border border-gray-100"
                                onPress={() => router.push(`/(patient)/prescription-details?id=${prescription.$id}`)}
                            >
                                <View className="flex-row items-start justify-between mb-3">
                                    <View className="flex-1">
                                        <Text className="font-bold text-gray-900">
                                            Dr. {doctor?.name || "Doctor"}
                                        </Text>
                                        <Text className="text-gray-500 text-sm">
                                            {formatDate(prescription.createdAt)}
                                        </Text>
                                    </View>
                                    <View className="bg-blue-100 px-3 py-1 rounded-full">
                                        <Text className="text-blue-700 text-xs font-medium">
                                            {medicines.length} medicine{medicines.length !== 1 ? "s" : ""}
                                        </Text>
                                    </View>
                                </View>

                                {/* Diagnosis */}
                                <View className="bg-gray-50 p-3 rounded-lg mb-3">
                                    <Text className="text-gray-500 text-xs mb-1">Diagnosis</Text>
                                    <Text className="text-gray-900" numberOfLines={2}>
                                        {prescription.diagnosis}
                                    </Text>
                                </View>

                                {/* Medicines Preview */}
                                {medicines.length > 0 && (
                                    <View>
                                        <Text className="text-gray-500 text-xs mb-2">Medicines</Text>
                                        {medicines.slice(0, 2).map((med: any, index: number) => (
                                            <View key={index} className="flex-row items-center mb-1">
                                                <Ionicons name="medical" size={14} color="#10b981" />
                                                <Text className="text-gray-700 ml-2">{med.name}</Text>
                                                <Text className="text-gray-400 ml-2 text-sm">- {med.dosage}</Text>
                                            </View>
                                        ))}
                                        {medicines.length > 2 && (
                                            <Text className="text-gray-400 text-sm">
                                                +{medicines.length - 2} more
                                            </Text>
                                        )}
                                    </View>
                                )}

                                {/* View Details */}
                                <View className="flex-row items-center justify-end mt-3 pt-3 border-t border-gray-100">
                                    <Text className="text-blue-600 font-medium mr-1">View Details</Text>
                                    <Ionicons name="chevron-forward" size={16} color="#2563eb" />
                                </View>
                            </TouchableOpacity>
                        );
                    })
                )}
                <View className="h-8" />
            </ScrollView>
        </View>
    );
}
