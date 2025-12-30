import { useState, useEffect } from "react";
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { getCurrentUser, getUserProfile } from "@/lib/auth";
import { getDoctorAppointments } from "@/lib/appointments";
import type { Appointment, UserProfile } from "@/types/models";

export default function DoctorDashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [stats, setStats] = useState({
    todayAppointments: 0,
    pendingAppointments: 0,
    totalPatients: 0,
    completedAppointments: 0,
  });
  const [todaySchedule, setTodaySchedule] = useState<Appointment[]>([]);
  const [patientNames, setPatientNames] = useState<Record<string, string>>({});

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const currentUser = await getCurrentUser();
      if (!currentUser) return;

      const profile = await getUserProfile(currentUser.$id);
      setUser(profile);

      const appointments = await getDoctorAppointments(currentUser.$id);
      const today = new Date().toISOString().split("T")[0];

      // Calculate stats
      const todayApts = appointments.filter((a) => a.date === today && a.status !== "cancelled");
      const pending = appointments.filter((a) => a.status === "pending");
      const completed = appointments.filter((a) => a.status === "completed");
      const uniquePatients = new Set(appointments.map((a) => a.patientId));

      setStats({
        todayAppointments: todayApts.length,
        pendingAppointments: pending.length,
        totalPatients: uniquePatients.size,
        completedAppointments: completed.length,
      });

      setTodaySchedule(todayApts.slice(0, 5));

      // Load patient names for today's schedule
      const names: Record<string, string> = {};
      for (const apt of todayApts) {
        if (!names[apt.patientId]) {
          const patientProfile = await getUserProfile(apt.patientId);
          names[apt.patientId] = patientProfile?.name || "Patient";
        }
      }
      setPatientNames(names);
    } catch (error) {
      console.error("Error loading dashboard:", error);
    } finally {
      setLoading(false);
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
    <ScrollView className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="bg-blue-600 pt-12 pb-6 px-4">
        <Text className="text-white text-lg">Welcome back,</Text>
        <Text className="text-white text-2xl font-bold">Dr. {user?.name || "Doctor"}</Text>
      </View>

      <View className="p-4 -mt-4">
        {/* Stats Grid */}
        <View className="flex-row flex-wrap gap-3 mb-4">
          <TouchableOpacity
            className="flex-1 min-w-[45%] bg-white rounded-xl p-4 border border-gray-100"
            onPress={() => router.push("/(doctor)/appointments")}
          >
            <View className="w-10 h-10 bg-yellow-100 rounded-full items-center justify-center mb-2">
              <Ionicons name="time" size={20} color="#f59e0b" />
            </View>
            <Text className="text-2xl font-bold text-gray-900">{stats.pendingAppointments}</Text>
            <Text className="text-gray-500 text-sm">Pending</Text>
          </TouchableOpacity>

          <TouchableOpacity
            className="flex-1 min-w-[45%] bg-white rounded-xl p-4 border border-gray-100"
            onPress={() => router.push("/(doctor)/appointments")}
          >
            <View className="w-10 h-10 bg-blue-100 rounded-full items-center justify-center mb-2">
              <Ionicons name="today" size={20} color="#2563eb" />
            </View>
            <Text className="text-2xl font-bold text-gray-900">{stats.todayAppointments}</Text>
            <Text className="text-gray-500 text-sm">Today</Text>
          </TouchableOpacity>

          <TouchableOpacity
            className="flex-1 min-w-[45%] bg-white rounded-xl p-4 border border-gray-100"
            onPress={() => router.push("/(doctor)/patients")}
          >
            <View className="w-10 h-10 bg-green-100 rounded-full items-center justify-center mb-2">
              <Ionicons name="people" size={20} color="#10b981" />
            </View>
            <Text className="text-2xl font-bold text-gray-900">{stats.totalPatients}</Text>
            <Text className="text-gray-500 text-sm">Patients</Text>
          </TouchableOpacity>

          <View className="flex-1 min-w-[45%] bg-white rounded-xl p-4 border border-gray-100">
            <View className="w-10 h-10 bg-purple-100 rounded-full items-center justify-center mb-2">
              <Ionicons name="checkmark-done" size={20} color="#8b5cf6" />
            </View>
            <Text className="text-2xl font-bold text-gray-900">{stats.completedAppointments}</Text>
            <Text className="text-gray-500 text-sm">Completed</Text>
          </View>
        </View>

        {/* Today's Schedule */}
        <View className="bg-white rounded-xl p-4 border border-gray-100">
          <View className="flex-row items-center justify-between mb-4">
            <Text className="text-lg font-bold text-gray-900">Today's Schedule</Text>
            <TouchableOpacity onPress={() => router.push("/(doctor)/appointments")}>
              <Text className="text-blue-600">See All</Text>
            </TouchableOpacity>
          </View>

          {todaySchedule.length === 0 ? (
            <View className="items-center py-6">
              <Ionicons name="calendar-outline" size={40} color="#d1d5db" />
              <Text className="text-gray-400 mt-2">No appointments today</Text>
            </View>
          ) : (
            todaySchedule.map((apt) => (
              <View
                key={apt.$id}
                className="flex-row items-center py-3 border-b border-gray-100 last:border-0"
              >
                <View className="w-10 h-10 bg-blue-100 rounded-full items-center justify-center">
                  <Text className="font-bold text-blue-600">
                    {patientNames[apt.patientId]?.charAt(0) || "P"}
                  </Text>
                </View>
                <View className="ml-3 flex-1">
                  <Text className="font-medium text-gray-900">
                    {patientNames[apt.patientId]}
                  </Text>
                  <Text className="text-gray-500 text-sm">{apt.slot}</Text>
                </View>
                <View
                  className={`px-2 py-1 rounded ${apt.status === "confirmed"
                      ? "bg-green-100"
                      : apt.status === "pending"
                        ? "bg-yellow-100"
                        : "bg-gray-100"
                    }`}
                >
                  <Text
                    className={`text-xs capitalize ${apt.status === "confirmed"
                        ? "text-green-700"
                        : apt.status === "pending"
                          ? "text-yellow-700"
                          : "text-gray-700"
                      }`}
                  >
                    {apt.status}
                  </Text>
                </View>
              </View>
            ))
          )}
        </View>
      </View>
    </ScrollView>
  );
}
