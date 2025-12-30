import { View, Text, TextInput, FlatList, TouchableOpacity, ActivityIndicator } from "react-native";
import { useState, useEffect } from "react";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { SPECIALIZATIONS } from "@/lib/config";
import { searchDoctors, getTopRatedDoctors } from "@/lib/doctors";
import { getUserProfile } from "@/lib/auth";
import type { DoctorProfile, UserProfile } from "@/types/models";

// Doctor Card Component
const DoctorCard = ({
  doctor,
  doctorUser,
  onPress
}: {
  doctor: DoctorProfile;
  doctorUser?: UserProfile;
  onPress: () => void;
}) => (
  <TouchableOpacity
    className="bg-white p-4 rounded-xl border border-gray-200 mb-3"
    onPress={onPress}
  >
    <View className="flex-row">
      <View className="w-14 h-14 bg-blue-100 rounded-full items-center justify-center">
        <Text className="text-xl font-bold text-blue-600">
          {doctorUser?.name?.charAt(0) || "D"}
        </Text>
      </View>
      <View className="flex-1 ml-4">
        <Text className="text-lg font-semibold text-gray-900">
          Dr. {doctorUser?.name || "Doctor"}
        </Text>
        <Text className="text-blue-600">{doctor.category}</Text>
        <View className="flex-row items-center mt-1">
          <Ionicons name="briefcase-outline" size={14} color="#6b7280" />
          <Text className="text-gray-600 ml-1">{doctor.experience || 0} yrs exp</Text>
        </View>
        <Text className="text-gray-500 text-sm mt-1" numberOfLines={1}>
          {doctor.hospitalName || "Hospital not specified"}
        </Text>
      </View>
      <View className="justify-center">
        <Ionicons name="chevron-forward" size={24} color="#9ca3af" />
      </View>
    </View>
  </TouchableOpacity>
);

export default function SearchDoctorsScreen() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [doctors, setDoctors] = useState<DoctorProfile[]>([]);
  const [doctorUsers, setDoctorUsers] = useState<Record<string, UserProfile>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDoctors();
  }, [selectedCategory, searchQuery]);

  const loadDoctors = async () => {
    setLoading(true);
    try {
      let results: DoctorProfile[];

      if (selectedCategory || searchQuery) {
        results = await searchDoctors({
          specialization: selectedCategory || searchQuery || undefined,
          category: selectedCategory || undefined,
        });
      } else {
        results = await getTopRatedDoctors(20);
      }

      setDoctors(results);

      // Load user profiles for doctors
      const users: Record<string, UserProfile> = {};
      for (const doc of results) {
        const user = await getUserProfile(doc.userId);
        if (user) users[doc.userId] = user;
      }
      setDoctorUsers(users);
    } catch (error) {
      console.error("Error loading doctors:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDoctorPress = (doctorId: string) => {
    router.push(`/(patient)/doctor-details?doctorId=${doctorId}`);
  };

  return (
    <View className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="bg-white pt-12 pb-4 px-4 border-b border-gray-200">
        <Text className="text-2xl font-bold text-gray-900 mb-3">Find Doctors</Text>

        {/* Search Bar */}
        <View className="flex-row items-center bg-gray-100 rounded-xl px-4 py-3">
          <Ionicons name="search" size={20} color="#6b7280" />
          <TextInput
            className="flex-1 ml-3 text-gray-900"
            placeholder="Search doctors..."
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery ? (
            <TouchableOpacity onPress={() => setSearchQuery("")}>
              <Ionicons name="close-circle" size={20} color="#9ca3af" />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      {/* Categories */}
      <View className="py-3 border-b border-gray-200 bg-white">
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={["All", ...SPECIALIZATIONS]}
          contentContainerStyle={{ paddingHorizontal: 16 }}
          keyExtractor={(item) => item}
          renderItem={({ item }) => {
            const isSelected = item === "All" ? !selectedCategory : selectedCategory === item;
            return (
              <TouchableOpacity
                className={`px-4 py-2 rounded-full mr-2 ${isSelected ? "bg-blue-600" : "bg-gray-100"
                  }`}
                onPress={() => setSelectedCategory(item === "All" ? null : item)}
              >
                <Text className={isSelected ? "text-white font-medium" : "text-gray-700"}>
                  {item}
                </Text>
              </TouchableOpacity>
            );
          }}
        />
      </View>

      {/* Results */}
      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#2563eb" />
        </View>
      ) : doctors.length === 0 ? (
        <View className="flex-1 items-center justify-center px-4">
          <Ionicons name="search-outline" size={60} color="#d1d5db" />
          <Text className="text-gray-500 text-center mt-4">
            No doctors found. Try a different search.
          </Text>
        </View>
      ) : (
        <FlatList
          data={doctors}
          keyExtractor={(item) => item.$id || item.userId}
          contentContainerStyle={{ padding: 16 }}
          renderItem={({ item }) => (
            <DoctorCard
              doctor={item}
              doctorUser={doctorUsers[item.userId]}
              onPress={() => handleDoctorPress(item.userId)}
            />
          )}
        />
      )}
    </View>
  );
}
