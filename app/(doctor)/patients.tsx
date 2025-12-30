import { useState, useEffect, useCallback } from "react";
import { View, Text, ScrollView, TouchableOpacity, RefreshControl, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { getCurrentUser, getUserProfile } from "@/lib/auth";
import { getDoctorAppointments } from "@/lib/appointments";
import type { Appointment, UserProfile } from "@/types/models";

export default function DoctorPatientsScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [patients, setPatients] = useState<{
    patientId: string;
    profile: UserProfile;
    lastAppointment: Appointment;
    totalAppointments: number;
  }[]>([]);

  useEffect(() => {
    loadPatients();
  }, []);

  const loadPatients = async () => {
    try {
      const user = await getCurrentUser();
      if (!user) return;

      const appointments = await getDoctorAppointments(user.$id);

      // Group by patient
      const patientMap = new Map<string, { appointments: Appointment[] }>();

      for (const apt of appointments) {
        if (!patientMap.has(apt.patientId)) {
          patientMap.set(apt.patientId, { appointments: [] });
        }
        patientMap.get(apt.patientId)!.appointments.push(apt);
      }

      // Load patient profiles and build list
      const patientList: typeof patients = [];

      for (const [patientId, data] of patientMap) {
        const profile = await getUserProfile(patientId);
        if (profile) {
          const sortedApts = data.appointments.sort(
            (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
          );
          patientList.push({
            patientId,
            profile,
            lastAppointment: sortedApts[0],
            totalAppointments: data.appointments.length,
          });
        }
      }

      setPatients(patientList);
    } catch (error) {
      console.error("Error loading patients:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadPatients();
  }, []);

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-US", {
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
        <Text className="text-2xl font-bold text-gray-900">My Patients</Text>
        <Text className="text-gray-500">
          {patients.length} patient{patients.length !== 1 ? "s" : ""} total
        </Text>
      </View>

      <ScrollView
        className="flex-1 p-4"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {patients.length === 0 ? (
          <View className="items-center py-12">
            <Ionicons name="people-outline" size={60} color="#d1d5db" />
            <Text className="text-gray-500 mt-4 text-center">No patients yet</Text>
            <Text className="text-gray-400 text-sm text-center mt-1">
              Patients who book appointments will appear here
            </Text>
          </View>
        ) : (
          patients.map((patient) => (
            <View
              key={patient.patientId}
              className="bg-white rounded-xl p-4 mb-3 border border-gray-100"
            >
              <View className="flex-row items-center mb-3">
                <View className="w-12 h-12 bg-green-100 rounded-full items-center justify-center">
                  <Text className="text-lg font-bold text-green-600">
                    {patient.profile.name?.charAt(0) || "P"}
                  </Text>
                </View>
                <View className="ml-3 flex-1">
                  <Text className="font-bold text-gray-900">{patient.profile.name}</Text>
                  <Text className="text-gray-500 text-sm">
                    {patient.totalAppointments} appointment{patient.totalAppointments !== 1 ? "s" : ""}
                  </Text>
                </View>
              </View>

              <View className="flex-row items-center mb-3 bg-gray-50 p-2 rounded-lg">
                <Ionicons name="calendar-outline" size={16} color="#6b7280" />
                <Text className="text-gray-600 ml-2 text-sm">
                  Last visit: {formatDate(patient.lastAppointment.date)}
                </Text>
                <View
                  className={`ml-auto px-2 py-0.5 rounded ${patient.lastAppointment.status === "completed"
                      ? "bg-green-100"
                      : patient.lastAppointment.status === "confirmed"
                        ? "bg-blue-100"
                        : "bg-yellow-100"
                    }`}
                >
                  <Text
                    className={`text-xs capitalize ${patient.lastAppointment.status === "completed"
                        ? "text-green-700"
                        : patient.lastAppointment.status === "confirmed"
                          ? "text-blue-700"
                          : "text-yellow-700"
                      }`}
                  >
                    {patient.lastAppointment.status}
                  </Text>
                </View>
              </View>

              {/* Action Buttons */}
              {(patient.lastAppointment.status === "confirmed" ||
                patient.lastAppointment.status === "completed") && (
                  <TouchableOpacity
                    className="bg-blue-600 py-2.5 rounded-lg flex-row items-center justify-center"
                    onPress={() =>
                      router.push(
                        `/(doctor)/create-prescription?appointmentId=${patient.lastAppointment.$id}`
                      )
                    }
                  >
                    <Ionicons name="document-text" size={18} color="white" />
                    <Text className="text-white font-medium ml-2">Create Prescription</Text>
                  </TouchableOpacity>
                )}
            </View>
          ))
        )}
        <View className="h-8" />
      </ScrollView>
    </View>
  );
}
