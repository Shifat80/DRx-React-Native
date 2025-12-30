import { useState, useEffect } from "react";
import { View, Text, ScrollView, TouchableOpacity, Alert, ActivityIndicator, Image } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { getDoctorProfile } from "@/lib/doctors";
import { getUserProfile, getCurrentUser } from "@/lib/auth";
import { getPhotoUrl } from "@/lib/storage";
import type { DoctorProfile, UserProfile } from "@/types/models";

export default function DoctorDetailsScreen() {
    const { doctorId } = useLocalSearchParams<{ doctorId: string }>();
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [doctor, setDoctor] = useState<DoctorProfile | null>(null);
    const [doctorUser, setDoctorUser] = useState<UserProfile | null>(null);
    const [photoUri, setPhotoUri] = useState<string | null>(null);

    useEffect(() => {
        loadDoctorDetails();
    }, [doctorId]);

    const loadDoctorDetails = async () => {
        if (!doctorId) return;

        try {
            const [dProfile, uProfile] = await Promise.all([
                getDoctorProfile(doctorId),
                getUserProfile(doctorId),
            ]);

            setDoctor(dProfile);
            setDoctorUser(uProfile);

            if ((dProfile as any)?.photoId) {
                setPhotoUri(getPhotoUrl((dProfile as any).photoId, 200, 200));
            }
        } catch (error) {
            console.error("Error loading doctor:", error);
            Alert.alert("Error", "Failed to load doctor details");
        } finally {
            setLoading(false);
        }
    };

    const handleBookAppointment = async () => {
        const user = await getCurrentUser();
        if (!user) {
            Alert.alert("Login Required", "Please login to book an appointment");
            return;
        }
        router.push(`/(patient)/book-appointment?doctorId=${doctorId}`);
    };

    if (loading) {
        return (
            <View className="flex-1 bg-gray-50 items-center justify-center">
                <ActivityIndicator size="large" color="#2563eb" />
            </View>
        );
    }

    if (!doctor) {
        return (
            <View className="flex-1 bg-gray-50 items-center justify-center p-4">
                <Text className="text-gray-600 text-center">Doctor not found</Text>
                <TouchableOpacity
                    className="mt-4 bg-blue-600 px-6 py-3 rounded-lg"
                    onPress={() => router.back()}
                >
                    <Text className="text-white font-semibold">Go Back</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <ScrollView className="flex-1 bg-gray-50">
            {/* Header Banner */}
            <View className="bg-blue-600 pt-12 pb-20 px-4">
                <TouchableOpacity
                    onPress={() => router.back()}
                    className="mb-4 flex-row items-center"
                >
                    <Ionicons name="arrow-back" size={24} color="white" />
                    <Text className="text-white ml-2 text-lg">Back</Text>
                </TouchableOpacity>
            </View>

            {/* Profile Card - Overlapping */}
            <View className="px-4 -mt-16">
                <View className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                    {/* Avatar */}
                    <View className="items-center -mt-16 mb-4">
                        {photoUri ? (
                            <Image
                                source={{ uri: photoUri }}
                                className="w-24 h-24 rounded-full border-4 border-white"
                                style={{ width: 96, height: 96, borderRadius: 48 }}
                            />
                        ) : (
                            <View className="w-24 h-24 bg-blue-100 rounded-full items-center justify-center border-4 border-white">
                                <Text className="text-3xl font-bold text-blue-600">
                                    {doctorUser?.name?.charAt(0)?.toUpperCase() || "D"}
                                </Text>
                            </View>
                        )}
                    </View>

                    {/* Name & Title */}
                    <View className="items-center">
                        <Text className="text-2xl font-bold text-gray-900">
                            Dr. {doctorUser?.name || "Unknown"}
                        </Text>
                        <Text className="text-gray-600 mt-1">{doctor.designation}</Text>

                        {/* Category Badge */}
                        <View className="bg-blue-100 px-4 py-1 rounded-full mt-3">
                            <Text className="text-blue-700 font-medium">{doctor.category}</Text>
                        </View>
                    </View>

                    {/* Stats Row */}
                    <View className="flex-row justify-around mt-6 pt-6 border-t border-gray-100">
                        <View className="items-center">
                            <Text className="text-2xl font-bold text-gray-900">{doctor.experience || 0}</Text>
                            <Text className="text-gray-500 text-sm">Years Exp.</Text>
                        </View>
                        <View className="items-center">
                            <Text className="text-2xl font-bold text-gray-900">
                                {(doctor as any).totalPatients || 0}
                            </Text>
                            <Text className="text-gray-500 text-sm">Patients</Text>
                        </View>
                        <View className="items-center">
                            <View className="flex-row items-center">
                                <Ionicons name="star" size={20} color="#f59e0b" />
                                <Text className="text-2xl font-bold text-gray-900 ml-1">
                                    {(doctor as any).rating?.toFixed(1) || "N/A"}
                                </Text>
                            </View>
                            <Text className="text-gray-500 text-sm">Rating</Text>
                        </View>
                    </View>
                </View>

                {/* Hospital Info */}
                <View className="bg-white rounded-xl p-4 mt-4 border border-gray-100">
                    <Text className="text-lg font-bold text-gray-900 mb-3">Hospital Info</Text>

                    <View className="flex-row items-start mb-3">
                        <Ionicons name="business" size={20} color="#6b7280" />
                        <View className="ml-3 flex-1">
                            <Text className="text-gray-500 text-sm">Hospital</Text>
                            <Text className="text-gray-900">{doctor.hospitalName || "Not specified"}</Text>
                        </View>
                    </View>

                    <View className="flex-row items-start">
                        <Ionicons name="location" size={20} color="#6b7280" />
                        <View className="ml-3 flex-1">
                            <Text className="text-gray-500 text-sm">Address</Text>
                            <Text className="text-gray-900">{doctor.hospitalAddress || "Not specified"}</Text>
                        </View>
                    </View>
                </View>

                {/* About Section */}
                <View className="bg-white rounded-xl p-4 mt-4 border border-gray-100">
                    <Text className="text-lg font-bold text-gray-900 mb-3">About</Text>
                    <Text className="text-gray-600">
                        Dr. {doctorUser?.name} is a {doctor.designation} with {doctor.experience || 0} years of experience.
                        Specializing in {doctor.category}, they provide quality healthcare at {doctor.hospitalName || "their clinic"}.
                    </Text>
                </View>

                {/* Reviews Section Placeholder */}
                <View className="bg-white rounded-xl p-4 mt-4 border border-gray-100">
                    <View className="flex-row items-center justify-between mb-3">
                        <Text className="text-lg font-bold text-gray-900">Reviews</Text>
                        <Text className="text-blue-600">See All</Text>
                    </View>
                    <View className="items-center py-6">
                        <Ionicons name="chatbubbles-outline" size={40} color="#d1d5db" />
                        <Text className="text-gray-400 mt-2">No reviews yet</Text>
                    </View>
                </View>

                {/* Book Button */}
                <TouchableOpacity
                    className="bg-blue-600 rounded-xl py-4 mt-6 mb-8 flex-row items-center justify-center"
                    onPress={handleBookAppointment}
                >
                    <Ionicons name="calendar" size={22} color="white" />
                    <Text className="text-white font-bold text-lg ml-2">Book Appointment</Text>
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
}
