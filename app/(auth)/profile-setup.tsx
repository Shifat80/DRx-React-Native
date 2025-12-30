import { useState, useEffect } from "react";
import { View, Text, TextInput, TouchableOpacity, Alert, ScrollView } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { getCurrentUser } from "@/lib/auth";
import { createDoctorProfile } from "@/lib/doctors";
import { createPatientProfile } from "@/lib/patients";
import { USER_ROLES, SPECIALIZATIONS, DATABASE_ID, COLLECTIONS } from "@/lib/config";
import { databases, ID } from "@/lib/appwrite";
import type { UserRole } from "@/types/models";

export default function ProfileSetupScreen() {
    const params = useLocalSearchParams<{ role?: string }>();
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [userId, setUserId] = useState<string | null>(null);
    const [userName, setUserName] = useState<string>("");
    const [userPhone, setUserPhone] = useState<string>("");
    const [selectedRole, setSelectedRole] = useState<UserRole | null>(
        params.role === "patient" || params.role === "doctor" ? params.role : null
    );

    // Patient fields
    const [age, setAge] = useState("");
    const [gender, setGender] = useState("male");
    const [bloodGroup, setBloodGroup] = useState("");
    const [emergencyContact, setEmergencyContact] = useState("");
    const [chronicConditions, setChronicConditions] = useState("");
    const [allergies, setAllergies] = useState("");

    // Doctor fields
    const [designation, setDesignation] = useState("");
    const [category, setCategory] = useState(SPECIALIZATIONS[0]);
    const [hospitalName, setHospitalName] = useState("");
    const [hospitalAddress, setHospitalAddress] = useState("");
    const [experience, setExperience] = useState("");
    const [licenseNumber, setLicenseNumber] = useState("");

    useEffect(() => {
        checkUser();
    }, []);

    const checkUser = async () => {
        const user = await getCurrentUser();
        if (!user) {
            Alert.alert("Error", "User not found. Please login again.");
            router.replace("/(auth)/login");
            return;
        }
        setUserId(user.$id);
        setUserName(user.name || "");
    };

    const handleSubmit = async () => {
        if (!userId || !selectedRole) {
            Alert.alert("Error", "Please select a role first");
            return;
        }

        if (!userName) {
            Alert.alert("Error", "Please enter your name");
            return;
        }

        setLoading(true);
        try {
            // First, create the user profile in users_profile collection
            await databases.createDocument(
                DATABASE_ID,
                COLLECTIONS.USERS_PROFILE,
                userId,
                {
                    userId,
                    role: selectedRole,
                    name: userName,
                    phone: userPhone || "",
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                }
            );

            // Then create role-specific profile
            if (selectedRole === USER_ROLES.PATIENT) {
                if (!age || !bloodGroup || !emergencyContact) {
                    Alert.alert("Error", "Please fill in all required fields");
                    setLoading(false);
                    return;
                }

                await createPatientProfile(userId, {
                    age: parseInt(age),
                    gender: gender as "male" | "female" | "other",
                    bloodGroup,
                    emergencyContact,
                    chronicConditions: chronicConditions ? chronicConditions.split(",").map(s => s.trim()) : [],
                    allergies: allergies ? allergies.split(",").map(s => s.trim()) : [],
                });
            } else if (selectedRole === USER_ROLES.DOCTOR) {
                if (!designation || !hospitalName || !hospitalAddress || !experience || !licenseNumber) {
                    Alert.alert("Error", "Please fill in all required fields");
                    setLoading(false);
                    return;
                }

                await createDoctorProfile(userId, {
                    designation,
                    category,
                    hospitalName,
                    hospitalAddress,
                    experience: parseInt(experience),
                    licenseNumber,
                    specialization: [],
                    availability: "",
                });
            }

            Alert.alert("Success", "Profile setup complete!", [
                { text: "OK", onPress: () => router.replace("/") }
            ]);
        } catch (error: any) {
            console.error("Profile setup error:", error);
            Alert.alert("Error", error.message || "Failed to create profile");
        } finally {
            setLoading(false);
        }
    };

    if (!userId) return <View className="flex-1 bg-white" />;

    return (
        <ScrollView className="flex-1 bg-white">
            <View className="p-6 pt-12">
                <View className="mb-8">
                    <Text className="text-3xl font-bold text-gray-900 mb-2">Complete Profile</Text>
                    <Text className="text-gray-600">
                        Please provide your details to continue
                    </Text>
                </View>

                {/* Name field */}
                <View className="mb-4">
                    <Text className="text-sm font-medium text-gray-700 mb-2">Full Name *</Text>
                    <TextInput
                        className="border border-gray-300 rounded-lg px-4 py-3"
                        value={userName}
                        onChangeText={setUserName}
                        placeholder="Your full name"
                    />
                </View>

                {/* Phone field */}
                <View className="mb-4">
                    <Text className="text-sm font-medium text-gray-700 mb-2">Phone</Text>
                    <TextInput
                        className="border border-gray-300 rounded-lg px-4 py-3"
                        value={userPhone}
                        onChangeText={setUserPhone}
                        placeholder="+880 1XXX-XXXXXX"
                        keyboardType="phone-pad"
                    />
                </View>

                {/* Role Selection */}
                <View className="mb-6">
                    <Text className="text-sm font-medium text-gray-700 mb-3">I am a: *</Text>
                    <View className="flex-row gap-4">
                        <TouchableOpacity
                            className={`flex-1 rounded-lg py-4 border-2 ${selectedRole === "patient"
                                    ? "bg-blue-50 border-blue-600"
                                    : "bg-white border-gray-300"
                                }`}
                            onPress={() => setSelectedRole("patient")}
                        >
                            <Text
                                className={`text-center font-semibold ${selectedRole === "patient" ? "text-blue-600" : "text-gray-700"
                                    }`}
                            >
                                Patient
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            className={`flex-1 rounded-lg py-4 border-2 ${selectedRole === "doctor"
                                    ? "bg-blue-50 border-blue-600"
                                    : "bg-white border-gray-300"
                                }`}
                            onPress={() => setSelectedRole("doctor")}
                        >
                            <Text
                                className={`text-center font-semibold ${selectedRole === "doctor" ? "text-blue-600" : "text-gray-700"
                                    }`}
                            >
                                Doctor
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {selectedRole === USER_ROLES.PATIENT ? (
                    <>
                        <View className="mb-4">
                            <Text className="text-sm font-medium text-gray-700 mb-2">Age *</Text>
                            <TextInput
                                className="border border-gray-300 rounded-lg px-4 py-3"
                                value={age}
                                onChangeText={setAge}
                                keyboardType="numeric"
                                placeholder="e.g. 25"
                            />
                        </View>

                        <View className="mb-4">
                            <Text className="text-sm font-medium text-gray-700 mb-2">Gender *</Text>
                            <View className="flex-row gap-2">
                                {["male", "female", "other"].map((g) => (
                                    <TouchableOpacity
                                        key={g}
                                        onPress={() => setGender(g)}
                                        className={`px-4 py-2 rounded-full border ${gender === g ? "bg-blue-100 border-blue-500" : "border-gray-300"
                                            }`}
                                    >
                                        <Text className={`capitalize ${gender === g ? "text-blue-700" : "text-gray-700"}`}>
                                            {g}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>

                        <View className="mb-4">
                            <Text className="text-sm font-medium text-gray-700 mb-2">Blood Group *</Text>
                            <TextInput
                                className="border border-gray-300 rounded-lg px-4 py-3"
                                value={bloodGroup}
                                onChangeText={setBloodGroup}
                                placeholder="e.g. O+"
                            />
                        </View>

                        <View className="mb-4">
                            <Text className="text-sm font-medium text-gray-700 mb-2">Emergency Contact *</Text>
                            <TextInput
                                className="border border-gray-300 rounded-lg px-4 py-3"
                                value={emergencyContact}
                                onChangeText={setEmergencyContact}
                                placeholder="Phone number"
                                keyboardType="phone-pad"
                            />
                        </View>

                        <View className="mb-4">
                            <Text className="text-sm font-medium text-gray-700 mb-2">Chronic Conditions (comma separated)</Text>
                            <TextInput
                                className="border border-gray-300 rounded-lg px-4 py-3"
                                value={chronicConditions}
                                onChangeText={setChronicConditions}
                                placeholder="e.g. Diabetes, Hypertension"
                            />
                        </View>

                        <View className="mb-4">
                            <Text className="text-sm font-medium text-gray-700 mb-2">Allergies (comma separated)</Text>
                            <TextInput
                                className="border border-gray-300 rounded-lg px-4 py-3"
                                value={allergies}
                                onChangeText={setAllergies}
                                placeholder="e.g. Peanuts, Penicillin"
                            />
                        </View>
                    </>
                ) : (
                    <>
                        <View className="mb-4">
                            <Text className="text-sm font-medium text-gray-700 mb-2">Designation *</Text>
                            <TextInput
                                className="border border-gray-300 rounded-lg px-4 py-3"
                                value={designation}
                                onChangeText={setDesignation}
                                placeholder="e.g. Senior Consultant"
                            />
                        </View>

                        <View className="mb-4">
                            <Text className="text-sm font-medium text-gray-700 mb-2">Category *</Text>
                            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row gap-2">
                                {SPECIALIZATIONS.map((s) => (
                                    <TouchableOpacity
                                        key={s}
                                        onPress={() => setCategory(s)}
                                        className={`px-4 py-2 rounded-full border mr-2 ${category === s ? "bg-blue-100 border-blue-500" : "border-gray-300"
                                            }`}
                                    >
                                        <Text className={category === s ? "text-blue-700" : "text-gray-700"}>
                                            {s}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </ScrollView>
                        </View>

                        <View className="mb-4">
                            <Text className="text-sm font-medium text-gray-700 mb-2">Hospital Name *</Text>
                            <TextInput
                                className="border border-gray-300 rounded-lg px-4 py-3"
                                value={hospitalName}
                                onChangeText={setHospitalName}
                                placeholder="e.g. City General Hospital"
                            />
                        </View>

                        <View className="mb-4">
                            <Text className="text-sm font-medium text-gray-700 mb-2">Hospital Address *</Text>
                            <TextInput
                                className="border border-gray-300 rounded-lg px-4 py-3"
                                value={hospitalAddress}
                                onChangeText={setHospitalAddress}
                                placeholder="Full address"
                                multiline
                            />
                        </View>

                        <View className="mb-4">
                            <Text className="text-sm font-medium text-gray-700 mb-2">Experience (Years) *</Text>
                            <TextInput
                                className="border border-gray-300 rounded-lg px-4 py-3"
                                value={experience}
                                onChangeText={setExperience}
                                keyboardType="numeric"
                                placeholder="e.g. 10"
                            />
                        </View>

                        <View className="mb-4">
                            <Text className="text-sm font-medium text-gray-700 mb-2">License Number *</Text>
                            <TextInput
                                className="border border-gray-300 rounded-lg px-4 py-3"
                                value={licenseNumber}
                                onChangeText={setLicenseNumber}
                                placeholder="Medical License Number"
                            />
                        </View>
                    </>
                )}

                <TouchableOpacity
                    className={`rounded-lg py-4 mt-6 mb-12 ${loading ? "bg-blue-300" : "bg-blue-600"}`}
                    onPress={handleSubmit}
                    disabled={loading}
                >
                    <Text className="text-white text-center font-semibold text-base">
                        {loading ? "Saving Profile..." : "Complete Setup"}
                    </Text>
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
}
