import { useState, useEffect, useCallback } from "react";
import { View, Text, ScrollView, TouchableOpacity, RefreshControl, ActivityIndicator, Image, Alert } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { getCurrentUser, getUserProfile, logout } from "@/lib/auth";
import { getPatientProfile } from "@/lib/patients";
import { uploadProfilePhoto, getPhotoUrl } from "@/lib/storage";
import type { UserProfile, PatientProfile } from "@/types/models";

export default function PatientProfileScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [patientProfile, setPatientProfile] = useState<PatientProfile | null>(null);
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const user = await getCurrentUser();
      if (!user) {
        router.replace("/(auth)/login");
        return;
      }

      const [uProfile, pProfile] = await Promise.all([
        getUserProfile(user.$id),
        getPatientProfile(user.$id),
      ]);

      setUserProfile(uProfile);
      setPatientProfile(pProfile);

      if ((uProfile as any)?.photoId) {
        setPhotoUri(getPhotoUrl((uProfile as any).photoId, 200, 200));
      }
    } catch (error) {
      console.error("Error loading profile:", error);
    } finally {
      setLoading(false);
    }
  };

  const pickImage = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission Denied", "We need camera roll permissions.");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setUploadingPhoto(true);
        try {
          const fileId = await uploadProfilePhoto({
            uri: result.assets[0].uri,
            name: `profile_${Date.now()}.jpg`,
            type: "image/jpeg",
          });
          setPhotoUri(getPhotoUrl(fileId, 200, 200));
          Alert.alert("Success", "Photo uploaded!");
        } catch (error: any) {
          Alert.alert("Error", error.message || "Failed to upload");
        } finally {
          setUploadingPhoto(false);
        }
      }
    } catch (error) {
      console.error("Image picker error:", error);
    }
  };

  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          await logout();
          router.replace("/(auth)/login");
        },
      },
    ]);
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
      <View className="bg-white pt-12 pb-6 items-center border-b border-gray-100">
        {/* Photo */}
        <TouchableOpacity onPress={pickImage} disabled={uploadingPhoto}>
          <View className="relative">
            {photoUri ? (
              <Image
                source={{ uri: photoUri }}
                style={{ width: 96, height: 96, borderRadius: 48 }}
              />
            ) : (
              <View className="w-24 h-24 bg-blue-100 rounded-full items-center justify-center">
                <Text className="text-3xl font-bold text-blue-600">
                  {userProfile?.name?.charAt(0)?.toUpperCase() || "P"}
                </Text>
              </View>
            )}
            <View className="absolute bottom-0 right-0 bg-blue-600 w-8 h-8 rounded-full items-center justify-center border-2 border-white">
              {uploadingPhoto ? (
                <ActivityIndicator size="small" color="white" />
              ) : (
                <Ionicons name="camera" size={16} color="white" />
              )}
            </View>
          </View>
        </TouchableOpacity>

        <Text className="text-2xl font-bold text-gray-900 mt-4">
          {userProfile?.name || "Patient"}
        </Text>
        <Text className="text-gray-500">{userProfile?.phone || "No phone"}</Text>
      </View>

      <View className="p-4">
        {/* Health Info */}
        <View className="bg-white rounded-xl p-4 border border-gray-100 mb-4">
          <Text className="text-lg font-bold text-gray-900 mb-3">Health Info</Text>

          <View className="flex-row flex-wrap gap-3">
            <View className="bg-red-50 px-4 py-2 rounded-lg">
              <Text className="text-red-500 text-xs">Blood Group</Text>
              <Text className="text-red-700 font-bold">
                {patientProfile?.bloodGroup || "N/A"}
              </Text>
            </View>
            <View className="bg-blue-50 px-4 py-2 rounded-lg">
              <Text className="text-blue-500 text-xs">Age</Text>
              <Text className="text-blue-700 font-bold">
                {patientProfile?.age || "N/A"} yrs
              </Text>
            </View>
            <View className="bg-purple-50 px-4 py-2 rounded-lg">
              <Text className="text-purple-500 text-xs">Gender</Text>
              <Text className="text-purple-700 font-bold capitalize">
                {patientProfile?.gender || "N/A"}
              </Text>
            </View>
          </View>

          {patientProfile?.emergencyContact && (
            <View className="mt-4 pt-3 border-t border-gray-100">
              <Text className="text-gray-500 text-sm">Emergency Contact</Text>
              <Text className="text-gray-900">{patientProfile.emergencyContact}</Text>
            </View>
          )}
        </View>

        {/* Quick Actions */}
        <TouchableOpacity
          className="bg-white rounded-xl p-4 border border-gray-100 mb-3 flex-row items-center"
          onPress={() => router.push("/(patient)/appointments")}
        >
          <Ionicons name="calendar" size={22} color="#2563eb" />
          <Text className="text-gray-900 font-medium ml-3 flex-1">My Appointments</Text>
          <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
        </TouchableOpacity>

        <TouchableOpacity
          className="bg-white rounded-xl p-4 border border-gray-100 mb-3 flex-row items-center"
          onPress={() => router.push("/(patient)/prescriptions")}
        >
          <Ionicons name="document-text" size={22} color="#10b981" />
          <Text className="text-gray-900 font-medium ml-3 flex-1">My Prescriptions</Text>
          <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
        </TouchableOpacity>

        <TouchableOpacity
          className="bg-white rounded-xl p-4 border border-gray-100 mb-3 flex-row items-center"
          onPress={() => Alert.alert("Coming Soon", "Health records feature coming soon!")}
        >
          <Ionicons name="folder" size={22} color="#8b5cf6" />
          <Text className="text-gray-900 font-medium ml-3 flex-1">Health Records</Text>
          <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
        </TouchableOpacity>

        <TouchableOpacity
          className="bg-red-50 rounded-xl p-4 border border-red-100 mt-4 flex-row items-center justify-center"
          onPress={handleLogout}
        >
          <Ionicons name="log-out-outline" size={20} color="#dc2626" />
          <Text className="text-red-600 font-semibold ml-2">Logout</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}
