import { useState, useEffect, useCallback } from "react";
import { View, Text, FlatList, TouchableOpacity, RefreshControl, ActivityIndicator, Alert, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { getCurrentUser, getUserProfile } from "@/lib/auth";
import { getPatientAppointments, cancelAppointment } from "@/lib/appointments";
import type { Appointment, UserProfile } from "@/types/models";

type TabType = "upcoming" | "past" | "cancelled";

export default function PatientAppointmentsScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<TabType>("upcoming");
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [doctorProfiles, setDoctorProfiles] = useState<Record<string, UserProfile>>({});

  useEffect(() => {
    loadAppointments();
  }, []);

  const loadAppointments = async () => {
    try {
      const user = await getCurrentUser();
      if (!user) return;

      const allAppointments = await getPatientAppointments(user.$id);
      setAppointments(allAppointments || []);

      const profiles: Record<string, UserProfile> = {};
      const uniqueDoctorIds = [...new Set((allAppointments || []).map((a) => a.doctorId))];

      for (const doctorId of uniqueDoctorIds) {
        if (doctorId) {
          const profile = await getUserProfile(doctorId);
          if (profile) profiles[doctorId] = profile;
        }
      }
      setDoctorProfiles(profiles);
    } catch (error) {
      console.error("Error loading appointments:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadAppointments();
  }, []);

  const handleCancel = (appointmentId: string) => {
    Alert.alert(
      "Cancel Appointment",
      "Are you sure you want to cancel this appointment?",
      [
        { text: "No", style: "cancel" },
        {
          text: "Yes, Cancel",
          style: "destructive",
          onPress: async () => {
            try {
              await cancelAppointment(appointmentId);
              loadAppointments();
              Alert.alert("Cancelled", "Appointment cancelled successfully");
            } catch (error) {
              Alert.alert("Error", "Failed to cancel appointment");
            }
          },
        },
      ]
    );
  };

  const getFilteredAppointments = () => {
    const today = new Date().toISOString().split("T")[0];

    return appointments.filter((apt) => {
      if (!apt || !apt.$id) return false;

      if (activeTab === "cancelled") {
        return apt.status === "cancelled";
      } else if (activeTab === "past") {
        return apt.date < today || apt.status === "completed";
      } else {
        return apt.date >= today && apt.status !== "cancelled" && apt.status !== "completed";
      }
    });
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return "N/A";
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending": return { bg: "#fef3c7", text: "#b45309" };
      case "confirmed": return { bg: "#d1fae5", text: "#047857" };
      case "completed": return { bg: "#dbeafe", text: "#1d4ed8" };
      case "cancelled": return { bg: "#fee2e2", text: "#dc2626" };
      default: return { bg: "#f3f4f6", text: "#6b7280" };
    }
  };

  const renderAppointmentItem = ({ item: apt }: { item: Appointment }) => {
    const doctor = doctorProfiles[apt.doctorId];
    const statusColors = getStatusColor(apt.status);

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.avatarRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {doctor?.name?.charAt(0) || "D"}
              </Text>
            </View>
            <View style={styles.doctorInfo}>
              <Text style={styles.doctorName}>Dr. {doctor?.name || "Unknown"}</Text>
              <View style={[styles.statusBadge, { backgroundColor: statusColors.bg }]}>
                <Text style={[styles.statusText, { color: statusColors.text }]}>
                  {apt.status}
                </Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.dateRow}>
          <View style={styles.dateItem}>
            <Ionicons name="calendar-outline" size={16} color="#6b7280" />
            <Text style={styles.dateText}>{formatDate(apt.date)}</Text>
          </View>
          <View style={styles.dateItem}>
            <Ionicons name="time-outline" size={16} color="#6b7280" />
            <Text style={styles.dateText}>{apt.slot || "N/A"}</Text>
          </View>
        </View>

        {apt.symptoms ? (
          <View style={styles.symptomsBox}>
            <Text style={styles.symptomsText}>{apt.symptoms}</Text>
          </View>
        ) : null}

        {activeTab === "upcoming" && apt.status !== "cancelled" ? (
          <TouchableOpacity
            style={styles.cancelBtn}
            onPress={() => handleCancel(apt.$id)}
          >
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
        ) : null}
      </View>
    );
  };

  const renderEmptyList = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="calendar-outline" size={60} color="#d1d5db" />
      <Text style={styles.emptyText}>No {activeTab} appointments</Text>
      {activeTab === "upcoming" ? (
        <TouchableOpacity
          style={styles.findDoctorBtn}
          onPress={() => router.push("/(patient)/search")}
        >
          <Text style={styles.findDoctorText}>Find a Doctor</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  const filteredData = getFilteredAppointments();

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Appointments</Text>
      </View>

      {/* Tabs - no map, explicit buttons */}
      <View style={styles.tabContainer}>
        <View style={styles.tabRow}>
          <TouchableOpacity
            onPress={() => setActiveTab("upcoming")}
            style={[styles.tabBtn, activeTab === "upcoming" && styles.tabBtnActive]}
          >
            <Text style={[styles.tabText, activeTab === "upcoming" && styles.tabTextActive]}>
              Upcoming
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setActiveTab("past")}
            style={[styles.tabBtn, activeTab === "past" && styles.tabBtnActive]}
          >
            <Text style={[styles.tabText, activeTab === "past" && styles.tabTextActive]}>
              Past
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setActiveTab("cancelled")}
            style={[styles.tabBtn, activeTab === "cancelled" && styles.tabBtnActive]}
          >
            <Text style={[styles.tabText, activeTab === "cancelled" && styles.tabTextActive]}>
              Cancelled
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* List */}
      <FlatList
        data={filteredData}
        keyExtractor={(item) => item.$id || Math.random().toString()}
        renderItem={renderAppointmentItem}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={renderEmptyList}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f9fafb" },
  loading: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#f9fafb" },
  header: { backgroundColor: "white", paddingTop: 48, paddingBottom: 16, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: "#e5e7eb" },
  headerTitle: { fontSize: 24, fontWeight: "bold", color: "#111827" },
  tabContainer: { backgroundColor: "white", paddingHorizontal: 16, paddingBottom: 12 },
  tabRow: { flexDirection: "row", backgroundColor: "#f3f4f6", borderRadius: 8, padding: 4 },
  tabBtn: { flex: 1, paddingVertical: 8, borderRadius: 6, alignItems: "center" },
  tabBtnActive: { backgroundColor: "white", shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 2, elevation: 2 },
  tabText: { fontWeight: "500", color: "#6b7280", textTransform: "capitalize" },
  tabTextActive: { color: "#2563eb" },
  listContent: { paddingTop: 16, paddingBottom: 32, paddingHorizontal: 16 },
  card: { backgroundColor: "white", borderRadius: 12, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: "#f3f4f6" },
  cardHeader: { marginBottom: 12 },
  avatarRow: { flexDirection: "row", alignItems: "center" },
  avatar: { width: 48, height: 48, backgroundColor: "#dbeafe", borderRadius: 24, alignItems: "center", justifyContent: "center" },
  avatarText: { fontSize: 18, fontWeight: "bold", color: "#2563eb" },
  doctorInfo: { marginLeft: 12, flex: 1 },
  doctorName: { fontWeight: "bold", color: "#111827", fontSize: 16 },
  statusBadge: { alignSelf: "flex-start", paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4, marginTop: 4 },
  statusText: { fontSize: 12, fontWeight: "500", textTransform: "capitalize" },
  dateRow: { flexDirection: "row", paddingTop: 12, borderTopWidth: 1, borderTopColor: "#f3f4f6" },
  dateItem: { flex: 1, flexDirection: "row", alignItems: "center" },
  dateText: { color: "#6b7280", marginLeft: 8 },
  symptomsBox: { marginTop: 12, backgroundColor: "#f9fafb", padding: 12, borderRadius: 8 },
  symptomsText: { color: "#6b7280", fontSize: 14 },
  cancelBtn: { marginTop: 12, backgroundColor: "#fef2f2", paddingVertical: 10, borderRadius: 8, alignItems: "center" },
  cancelText: { color: "#dc2626", fontWeight: "500" },
  emptyContainer: { alignItems: "center", paddingVertical: 48 },
  emptyText: { color: "#6b7280", marginTop: 16, textAlign: "center" },
  findDoctorBtn: { backgroundColor: "#2563eb", paddingHorizontal: 24, paddingVertical: 12, borderRadius: 8, marginTop: 16 },
  findDoctorText: { color: "white", fontWeight: "600" },
});
