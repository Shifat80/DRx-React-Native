import { useState, useEffect } from "react";
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { getCurrentUser, getUserProfile } from "@/lib/auth";
import { getPatientAppointments } from "@/lib/appointments";
import { getPatientPrescriptions } from "@/lib/prescriptions";
import type { Appointment, UserProfile } from "@/types/models";

export default function PatientHomeScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [upcomingAppointments, setUpcomingAppointments] = useState<Appointment[]>([]);
  const [prescriptionCount, setPrescriptionCount] = useState(0);
  const [doctorNames, setDoctorNames] = useState<Record<string, string>>({});

  useEffect(() => {
    loadHome();
  }, []);

  const loadHome = async () => {
    try {
      const currentUser = await getCurrentUser();
      if (!currentUser) return;

      const profile = await getUserProfile(currentUser.$id);
      setUser(profile);

      const appointments = await getPatientAppointments(currentUser.$id);
      const prescriptions = await getPatientPrescriptions(currentUser.$id);

      const today = new Date().toISOString().split("T")[0];
      const upcoming = appointments
        .filter((a) => a.date >= today && a.status !== "cancelled")
        .slice(0, 3);

      setUpcomingAppointments(upcoming);
      setPrescriptionCount(prescriptions.length);

      // Load doctor names
      const names: Record<string, string> = {};
      for (const apt of upcoming) {
        if (!names[apt.doctorId]) {
          const docProfile = await getUserProfile(apt.doctorId);
          names[apt.doctorId] = docProfile?.name || "Doctor";
        }
      }
      setDoctorNames(names);
    } catch (error) {
      console.error("Error loading home:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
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
    <ScrollView className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="bg-blue-600 pt-12 pb-6 px-4">
        <Text className="text-white text-lg">Hello,</Text>
        <Text className="text-white text-2xl font-bold">{user?.name || "Patient"} 👋</Text>
      </View>

      <View className="p-4 -mt-4">
        {/* Quick Actions */}
        <View className="bg-white rounded-xl p-4 border border-gray-100 mb-4">
          <Text className="text-lg font-bold text-gray-900 mb-3">Quick Actions</Text>
          <View className="flex-row gap-3">
            <TouchableOpacity
              className="flex-1 bg-blue-50 rounded-xl p-4 items-center"
              onPress={() => router.push("/(patient)/search")}
            >
              <View className="w-12 h-12 bg-blue-100 rounded-full items-center justify-center mb-2">
                <Ionicons name="search" size={24} color="#2563eb" />
              </View>
              <Text className="text-blue-700 font-medium text-center">Find Doctor</Text>
            </TouchableOpacity>

            <TouchableOpacity
              className="flex-1 bg-green-50 rounded-xl p-4 items-center"
              onPress={() => router.push("/(patient)/appointments")}
            >
              <View className="w-12 h-12 bg-green-100 rounded-full items-center justify-center mb-2">
                <Ionicons name="calendar" size={24} color="#10b981" />
              </View>
              <Text className="text-green-700 font-medium text-center">Appointments</Text>
            </TouchableOpacity>

            <TouchableOpacity
              className="flex-1 bg-purple-50 rounded-xl p-4 items-center"
              onPress={() => router.push("/(patient)/prescriptions")}
            >
              <View className="w-12 h-12 bg-purple-100 rounded-full items-center justify-center mb-2">
                <Ionicons name="document-text" size={24} color="#8b5cf6" />
              </View>
              <Text className="text-purple-700 font-medium text-center">Rx ({prescriptionCount})</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Upcoming Appointments */}
        <View className="bg-white rounded-xl p-4 border border-gray-100 mb-4">
          <View className="flex-row items-center justify-between mb-3">
            <Text className="text-lg font-bold text-gray-900">Upcoming Appointments</Text>
            <TouchableOpacity onPress={() => router.push("/(patient)/appointments")}>
              <Text className="text-blue-600">See All</Text>
            </TouchableOpacity>
          </View>

          {upcomingAppointments.length === 0 ? (
            <View className="items-center py-6">
              <Ionicons name="calendar-outline" size={40} color="#d1d5db" />
              <Text className="text-gray-400 mt-2">No upcoming appointments</Text>
              <TouchableOpacity
                className="mt-3 bg-blue-600 px-4 py-2 rounded-lg"
                onPress={() => router.push("/(patient)/search")}
              >
                <Text className="text-white font-medium">Book Now</Text>
              </TouchableOpacity>
            </View>
          ) : (
            upcomingAppointments.map((apt) => (
              <TouchableOpacity
                key={apt.$id}
                className="flex-row items-center py-3 border-b border-gray-100"
                onPress={() => router.push("/(patient)/appointments")}
              >
                <View className="w-12 h-12 bg-blue-100 rounded-full items-center justify-center">
                  <Text className="font-bold text-blue-600">
                    {doctorNames[apt.doctorId]?.charAt(0) || "D"}
                  </Text>
                </View>
                <View className="ml-3 flex-1">
                  <Text className="font-medium text-gray-900">
                    Dr. {doctorNames[apt.doctorId]}
                  </Text>
                  <View className="flex-row items-center mt-1">
                    <Ionicons name="calendar-outline" size={14} color="#6b7280" />
                    <Text className="text-gray-500 text-sm ml-1">{formatDate(apt.date)}</Text>
                    <Text className="text-gray-400 mx-2">•</Text>
                    <Text className="text-gray-500 text-sm">{apt.slot}</Text>
                  </View>
                </View>
                <View
                  className={`px-2 py-1 rounded ${apt.status === "confirmed" ? "bg-green-100" : "bg-yellow-100"
                    }`}
                >
                  <Text
                    className={`text-xs capitalize ${apt.status === "confirmed" ? "text-green-700" : "text-yellow-700"
                      }`}
                  >
                    {apt.status}
                  </Text>
                </View>
              </TouchableOpacity>
            ))
          )}
        </View>

        {/* Health Tips */}
        <View className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl p-4">
          <View className="flex-row items-center">
            <Ionicons name="heart" size={24} color="white" />
            <Text className="text-white font-bold text-lg ml-2">Health Tip</Text>
          </View>
          <Text className="text-white mt-2 opacity-90">
            Stay hydrated! Drink at least 8 glasses of water daily for better health.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}
