import { useState, useEffect } from "react";
import { View, Text, ScrollView, TouchableOpacity, TextInput, Alert, Modal, ActivityIndicator, Image } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { getCurrentUser, getUserProfile, logout } from "@/lib/auth";
import { getDoctorProfile, updateDoctorProfile, createDoctorProfile } from "@/lib/doctors";
import { uploadProfilePhoto, getPhotoUrl } from "@/lib/storage";
import { SPECIALIZATIONS } from "@/lib/config";
import type { UserProfile, DoctorProfile } from "@/types/models";

export default function DoctorProfileScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [doctorProfile, setDoctorProfile] = useState<DoctorProfile | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoUri, setPhotoUri] = useState<string | null>(null);

  // Edit form state
  const [editDesignation, setEditDesignation] = useState("");
  const [editHospitalName, setEditHospitalName] = useState("");
  const [editHospitalAddress, setEditHospitalAddress] = useState("");
  const [editExperience, setEditExperience] = useState("");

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

      const [uProfile, dProfile] = await Promise.all([
        getUserProfile(user.$id),
        getDoctorProfile(user.$id),
      ]);

      setUserProfile(uProfile);
      setDoctorProfile(dProfile);

      // Set photo URL if exists
      if ((dProfile as any)?.photoId) {
        setPhotoUri(getPhotoUrl((dProfile as any).photoId, 200, 200));
      }

      // Initialize edit form
      if (dProfile) {
        setEditDesignation(dProfile.designation || "");
        setEditHospitalName(dProfile.hospitalName || "");
        setEditHospitalAddress(dProfile.hospitalAddress || "");
        setEditExperience(dProfile.experience?.toString() || "");
      }
    } catch (error) {
      console.error("Error loading profile:", error);
    } finally {
      setLoading(false);
    }
  };

  const pickImage = async () => {
    try {
      // Request permission
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission Denied", "We need camera roll permissions to upload your photo.");
        return;
      }

      // Pick image
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        setUploadingPhoto(true);

        try {
          // Upload to Appwrite
          const fileId = await uploadProfilePhoto({
            uri: asset.uri,
            name: `profile_${Date.now()}.jpg`,
            type: "image/jpeg",
          });

          // Update doctor profile with photo ID
          const user = await getCurrentUser();
          if (user) {
            await updateDoctorProfile(user.$id, { photoId: fileId } as any);
            setPhotoUri(getPhotoUrl(fileId, 200, 200));
            Alert.alert("Success", "Photo uploaded successfully!");
          }
        } catch (error: any) {
          console.error("Upload error:", error);
          Alert.alert("Error", error.message || "Failed to upload photo");
        } finally {
          setUploadingPhoto(false);
        }
      }
    } catch (error: any) {
      console.error("Image picker error:", error);
      Alert.alert("Error", "Failed to pick image");
    }
  };

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      const user = await getCurrentUser();
      if (!user) {
        Alert.alert("Error", "Not logged in");
        return;
      }

      if (doctorProfile) {
        // Update existing profile
        await updateDoctorProfile(user.$id, {
          designation: editDesignation,
          hospitalName: editHospitalName,
          hospitalAddress: editHospitalAddress,
          experience: parseInt(editExperience) || 0,
        });
      } else {
        // Create new profile
        await createDoctorProfile(user.$id, {
          designation: editDesignation,
          category: "General Physician",
          hospitalName: editHospitalName,
          hospitalAddress: editHospitalAddress,
          experience: parseInt(editExperience) || 0,
          licenseNumber: "PENDING",
        });
      }

      await loadProfile();
      setIsEditing(false);
      Alert.alert("Success", "Profile saved successfully!");
    } catch (error: any) {
      console.error("Save profile error:", error);
      Alert.alert("Error", error.message || "Failed to save profile");
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          try {
            await logout();
            router.replace("/(auth)/login");
          } catch (error) {
            Alert.alert("Error", "Failed to logout");
          }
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
      <View className="p-4">
        {/* Profile Header */}
        <View className="bg-white p-6 rounded-2xl border border-gray-200 mb-6 items-center">
          {/* Profile Photo */}
          <TouchableOpacity onPress={pickImage} disabled={uploadingPhoto}>
            <View className="relative">
              {photoUri ? (
                <Image
                  source={{ uri: photoUri }}
                  className="w-24 h-24 rounded-full"
                  style={{ width: 96, height: 96, borderRadius: 48 }}
                />
              ) : (
                <View className="w-24 h-24 bg-blue-100 rounded-full items-center justify-center">
                  <Text className="text-3xl font-bold text-blue-600">
                    {userProfile?.name?.charAt(0)?.toUpperCase() || "D"}
                  </Text>
                </View>
              )}

              {/* Camera Icon Overlay */}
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
            {doctorProfile?.designation || "Doctor"}
          </Text>
          <Text className="text-lg text-gray-600 mt-1">
            {userProfile?.name || "Doctor Name"}
          </Text>
          <View className="flex-row items-center mt-2">
            <Ionicons name="call-outline" size={16} color="#6b7280" />
            <Text className="text-gray-500 ml-2">{userProfile?.phone || "No phone"}</Text>
          </View>

          {/* Specialization Badge */}
          {doctorProfile?.category && (
            <View className="bg-blue-100 px-4 py-1 rounded-full mt-3">
              <Text className="text-blue-700 font-medium">{doctorProfile.category}</Text>
            </View>
          )}
        </View>

        {/* Profile Info Cards */}
        <View className="bg-white p-4 rounded-xl border border-gray-200 mb-4">
          <Text className="text-lg font-bold text-gray-900 mb-4">Professional Info</Text>

          <View className="flex-row items-center mb-3">
            <Ionicons name="business-outline" size={20} color="#6b7280" />
            <View className="ml-3">
              <Text className="text-gray-500 text-sm">Hospital</Text>
              <Text className="text-gray-900">{doctorProfile?.hospitalName || "Not set"}</Text>
            </View>
          </View>

          <View className="flex-row items-center mb-3">
            <Ionicons name="location-outline" size={20} color="#6b7280" />
            <View className="ml-3">
              <Text className="text-gray-500 text-sm">Address</Text>
              <Text className="text-gray-900">{doctorProfile?.hospitalAddress || "Not set"}</Text>
            </View>
          </View>

          <View className="flex-row items-center mb-3">
            <Ionicons name="time-outline" size={20} color="#6b7280" />
            <View className="ml-3">
              <Text className="text-gray-500 text-sm">Experience</Text>
              <Text className="text-gray-900">{doctorProfile?.experience || 0} years</Text>
            </View>
          </View>

          <View className="flex-row items-center">
            <Ionicons name="document-text-outline" size={20} color="#6b7280" />
            <View className="ml-3">
              <Text className="text-gray-500 text-sm">License Number</Text>
              <Text className="text-gray-900">{doctorProfile?.licenseNumber || "Not set"}</Text>
            </View>
          </View>
        </View>

        {/* Actions */}
        <TouchableOpacity
          className="bg-blue-600 p-4 rounded-xl mb-3 flex-row items-center justify-center"
          onPress={() => setIsEditing(true)}
        >
          <Ionicons name="create-outline" size={20} color="white" />
          <Text className="text-white font-semibold ml-2">Edit Profile</Text>
        </TouchableOpacity>

        <TouchableOpacity
          className="bg-white p-4 rounded-xl border border-gray-200 mb-3 flex-row items-center"
          onPress={() => Alert.alert("Coming Soon", "Availability settings coming soon!")}
        >
          <Ionicons name="calendar-outline" size={20} color="#374151" />
          <Text className="text-gray-900 font-medium ml-3">Availability Settings</Text>
          <Ionicons name="chevron-forward" size={20} color="#9ca3af" style={{ marginLeft: "auto" }} />
        </TouchableOpacity>

        <TouchableOpacity
          className="bg-red-50 p-4 rounded-xl border border-red-100 mt-4 flex-row items-center justify-center"
          onPress={handleLogout}
        >
          <Ionicons name="log-out-outline" size={20} color="#dc2626" />
          <Text className="text-red-600 font-semibold ml-2">Logout</Text>
        </TouchableOpacity>
      </View>

      {/* Edit Profile Modal */}
      <Modal visible={isEditing} animationType="slide" presentationStyle="pageSheet">
        <View className="flex-1 bg-white">
          <View className="flex-row items-center justify-between p-4 border-b border-gray-200">
            <TouchableOpacity onPress={() => setIsEditing(false)}>
              <Text className="text-blue-600 text-lg">Cancel</Text>
            </TouchableOpacity>
            <Text className="text-lg font-bold text-gray-900">Edit Profile</Text>
            <TouchableOpacity onPress={handleSaveProfile} disabled={saving}>
              <Text className={`text-lg font-semibold ${saving ? "text-gray-400" : "text-blue-600"}`}>
                {saving ? "Saving..." : "Save"}
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView className="p-4">
            <View className="mb-4">
              <Text className="text-sm font-medium text-gray-700 mb-2">Designation</Text>
              <TextInput
                className="border border-gray-300 rounded-lg px-4 py-3"
                value={editDesignation}
                onChangeText={setEditDesignation}
                placeholder="e.g. Senior Consultant"
              />
            </View>

            <View className="mb-4">
              <Text className="text-sm font-medium text-gray-700 mb-2">Hospital Name</Text>
              <TextInput
                className="border border-gray-300 rounded-lg px-4 py-3"
                value={editHospitalName}
                onChangeText={setEditHospitalName}
                placeholder="e.g. City General Hospital"
              />
            </View>

            <View className="mb-4">
              <Text className="text-sm font-medium text-gray-700 mb-2">Hospital Address</Text>
              <TextInput
                className="border border-gray-300 rounded-lg px-4 py-3"
                value={editHospitalAddress}
                onChangeText={setEditHospitalAddress}
                placeholder="Full address"
                multiline
                numberOfLines={3}
              />
            </View>

            <View className="mb-4">
              <Text className="text-sm font-medium text-gray-700 mb-2">Experience (Years)</Text>
              <TextInput
                className="border border-gray-300 rounded-lg px-4 py-3"
                value={editExperience}
                onChangeText={setEditExperience}
                placeholder="e.g. 10"
                keyboardType="numeric"
              />
            </View>
          </ScrollView>
        </View>
      </Modal>
    </ScrollView>
  );
}
