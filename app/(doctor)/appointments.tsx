import { useState, useEffect, useCallback } from "react";
import { View, Text, FlatList, TouchableOpacity, RefreshControl, ActivityIndicator, Alert, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { getCurrentUser, getUserProfile } from "@/lib/auth";
import { getDoctorAppointments, updateAppointmentStatus } from "@/lib/appointments";
import type { Appointment, UserProfile } from "@/types/models";

type TabType = "pending" | "today" | "all";

export default function DoctorAppointmentsScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<TabType>("pending");
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [patientProfiles, setPatientProfiles] = useState<Record<string, UserProfile>>({});
  const [stats, setStats] = useState({ pending: 0, today: 0, completed: 0 });

  useEffect(() => {
    loadAppointments();
  }, []);

  const loadAppointments = async () => {
    try {
      const user = await getCurrentUser();
      if (!user) return;

      const allAppointments = await getDoctorAppointments(user.$id);
      setAppointments(allAppointments || []);

      const today = new Date().toISOString().split("T")[0];
      const pendingCount = (allAppointments || []).filter((a) => a.status === "pending").length;
      const todayCount = (allAppointments || []).filter((a) => a.date === today && a.status !== "cancelled").length;
      const completedCount = (allAppointments || []).filter((a) => a.status === "completed").length;
      setStats({ pending: pendingCount, today: todayCount, completed: completedCount });

      const profiles: Record<string, UserProfile> = {};
      const uniquePatientIds = [...new Set((allAppointments || []).map((a) => a.patientId))];

      for (const patientId of uniquePatientIds) {
        if (patientId) {
          const profile = await getUserProfile(patientId);
          if (profile) profiles[patientId] = profile;
        }
      }
      setPatientProfiles(profiles);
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

  const handleStatusUpdate = async (appointmentId: string, newStatus: "confirmed" | "cancelled" | "completed") => {
    try {
      await updateAppointmentStatus(appointmentId, newStatus);
      loadAppointments();
      Alert.alert("Success", `Appointment ${newStatus}`);
    } catch (error) {
      Alert.alert("Error", "Failed to update appointment");
    }
  };

  const getFilteredAppointments = () => {
    const today = new Date().toISOString().split("T")[0];

    return appointments.filter((apt) => {
      if (!apt || !apt.$id) return false;

      if (activeTab === "pending") {
        return apt.status === "pending";
      } else if (activeTab === "today") {
        return apt.date === today && apt.status !== "cancelled";
      } else {
        return true;
      }
    });
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return "N/A";
    try {
      return new Date(dateStr).toLocaleDateString("en-US", {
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
    const patient = patientProfiles[apt.patientId];
    const statusColors = getStatusColor(apt.status);

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.avatarRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {patient?.name?.charAt(0) || "P"}
              </Text>
            </View>
            <View style={styles.patientInfo}>
              <Text style={styles.patientName}>{patient?.name || "Patient"}</Text>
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

        {/* Action buttons */}
        {apt.status === "pending" ? (
          <View style={styles.actionRow}>
            <TouchableOpacity
              style={styles.confirmBtn}
              onPress={() => handleStatusUpdate(apt.$id, "confirmed")}
            >
              <Text style={styles.confirmText}>Confirm</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.declineBtn}
              onPress={() => handleStatusUpdate(apt.$id, "cancelled")}
            >
              <Text style={styles.declineText}>Decline</Text>
            </TouchableOpacity>
          </View>
        ) : apt.status === "confirmed" ? (
          <View style={styles.actionRow}>
            <TouchableOpacity
              style={styles.completeBtn}
              onPress={() => handleStatusUpdate(apt.$id, "completed")}
            >
              <Text style={styles.completeText}>Mark Complete</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.prescribeBtn}
              onPress={() => router.push(`/(doctor)/create-prescription?appointmentId=${apt.$id}`)}
            >
              <Text style={styles.prescribeText}>Prescribe</Text>
            </TouchableOpacity>
          </View>
        ) : null}
      </View>
    );
  };

  const renderEmptyList = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="calendar-outline" size={60} color="#d1d5db" />
      <Text style={styles.emptyText}>No {activeTab} appointments</Text>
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
        <Text style={styles.headerTitle}>Appointments</Text>
        <Text style={styles.headerSub}>Manage your appointments</Text>
      </View>

      {/* Stats */}
      <View style={styles.statsRow}>
        <View style={[styles.statCard, { backgroundColor: "#fef3c7" }]}>
          <Text style={[styles.statNum, { color: "#b45309" }]}>{stats.pending}</Text>
          <Text style={[styles.statLabel, { color: "#92400e" }]}>Pending</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: "#dbeafe" }]}>
          <Text style={[styles.statNum, { color: "#1d4ed8" }]}>{stats.today}</Text>
          <Text style={[styles.statLabel, { color: "#1e40af" }]}>Today</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: "#d1fae5" }]}>
          <Text style={[styles.statNum, { color: "#047857" }]}>{stats.completed}</Text>
          <Text style={[styles.statLabel, { color: "#065f46" }]}>Done</Text>
        </View>
      </View>

      {/* Tabs - explicit, no map */}
      <View style={styles.tabRow}>
        <TouchableOpacity
          onPress={() => setActiveTab("pending")}
          style={[styles.tabBtn, activeTab === "pending" && styles.tabBtnActive]}
        >
          <Text style={[styles.tabText, activeTab === "pending" && styles.tabTextActive]}>
            Pending
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setActiveTab("today")}
          style={[styles.tabBtn, activeTab === "today" && styles.tabBtnActive]}
        >
          <Text style={[styles.tabText, activeTab === "today" && styles.tabTextActive]}>
            Today
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setActiveTab("all")}
          style={[styles.tabBtn, activeTab === "all" && styles.tabBtnActive]}
        >
          <Text style={[styles.tabText, activeTab === "all" && styles.tabTextActive]}>
            All
          </Text>
        </TouchableOpacity>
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
  headerSub: { color: "#6b7280", marginTop: 4 },
  statsRow: { flexDirection: "row", padding: 16, gap: 12 },
  statCard: { flex: 1, padding: 12, borderRadius: 12, alignItems: "center" },
  statNum: { fontSize: 24, fontWeight: "bold" },
  statLabel: { fontSize: 12, marginTop: 4 },
  tabRow: { flexDirection: "row", paddingHorizontal: 16, paddingBottom: 12, gap: 8 },
  tabBtn: { flex: 1, paddingVertical: 10, borderRadius: 8, alignItems: "center", backgroundColor: "#f3f4f6" },
  tabBtnActive: { backgroundColor: "#2563eb" },
  tabText: { fontWeight: "500", color: "#6b7280" },
  tabTextActive: { color: "white" },
  listContent: { paddingHorizontal: 16, paddingBottom: 32 },
  card: { backgroundColor: "white", borderRadius: 12, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: "#f3f4f6" },
  cardHeader: { marginBottom: 12 },
  avatarRow: { flexDirection: "row", alignItems: "center" },
  avatar: { width: 48, height: 48, backgroundColor: "#d1fae5", borderRadius: 24, alignItems: "center", justifyContent: "center" },
  avatarText: { fontSize: 18, fontWeight: "bold", color: "#10b981" },
  patientInfo: { marginLeft: 12, flex: 1 },
  patientName: { fontWeight: "bold", color: "#111827", fontSize: 16 },
  statusBadge: { alignSelf: "flex-start", paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4, marginTop: 4 },
  statusText: { fontSize: 12, fontWeight: "500", textTransform: "capitalize" },
  dateRow: { flexDirection: "row", paddingTop: 12, borderTopWidth: 1, borderTopColor: "#f3f4f6" },
  dateItem: { flex: 1, flexDirection: "row", alignItems: "center" },
  dateText: { color: "#6b7280", marginLeft: 8 },
  symptomsBox: { marginTop: 12, backgroundColor: "#f9fafb", padding: 12, borderRadius: 8 },
  symptomsText: { color: "#6b7280", fontSize: 14 },
  actionRow: { flexDirection: "row", gap: 12, marginTop: 12 },
  confirmBtn: { flex: 1, backgroundColor: "#d1fae5", paddingVertical: 10, borderRadius: 8, alignItems: "center" },
  confirmText: { color: "#047857", fontWeight: "500" },
  declineBtn: { flex: 1, backgroundColor: "#fee2e2", paddingVertical: 10, borderRadius: 8, alignItems: "center" },
  declineText: { color: "#dc2626", fontWeight: "500" },
  completeBtn: { flex: 1, backgroundColor: "#dbeafe", paddingVertical: 10, borderRadius: 8, alignItems: "center" },
  completeText: { color: "#1d4ed8", fontWeight: "500" },
  prescribeBtn: { flex: 1, backgroundColor: "#2563eb", paddingVertical: 10, borderRadius: 8, alignItems: "center" },
  prescribeText: { color: "white", fontWeight: "500" },
  emptyContainer: { alignItems: "center", paddingVertical: 48 },
  emptyText: { color: "#6b7280", marginTop: 16, textAlign: "center" },
});
