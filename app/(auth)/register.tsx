import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, Alert, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { register } from "@/lib/auth";
import { USER_ROLES } from "@/lib/config";
import type { UserRole } from "@/types/models";

export default function RegisterScreen() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [role, setRole] = useState<UserRole>("patient");
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleRegister = async () => {
        // Validation
        if (!name || !email || !phone || !password || !confirmPassword) {
            Alert.alert("Error", "Please fill in all fields");
            return;
        }

        if (password !== confirmPassword) {
            Alert.alert("Error", "Passwords do not match");
            return;
        }

        if (password.length < 8) {
            Alert.alert("Error", "Password must be at least 8 characters");
            return;
        }

        setLoading(true);
        try {
            await register({
                name,
                email,
                phone,
                password,
                role,
            });

            Alert.alert(
                "Success",
                "Registration successful! Please check your email for verification.",
                [
                    {
                        text: "OK",
                        onPress: () => router.push(`/profile-setup?role=${role}`),
                    },
                ]
            );
        } catch (error: any) {
            Alert.alert("Registration Failed", error.message || "Please try again");
        } finally {
            setLoading(false);
        }
    };

    return (
        <ScrollView className="flex-1 bg-white">
            <View className="p-6 pt-12">
                <View className="mb-8">
                    <Text className="text-3xl font-bold text-gray-900 mb-2">Create Account</Text>
                    <Text className="text-gray-600">Join DRX healthcare platform</Text>
                </View>

                {/* Role Selection */}
                <View className="mb-6">
                    <Text className="text-sm font-medium text-gray-700 mb-3">I am a:</Text>
                    <View className="flex-row gap-4">
                        <TouchableOpacity
                            className={`flex-1 rounded-lg py-4 border-2 ${role === USER_ROLES.PATIENT
                                    ? "bg-blue-50 border-blue-600"
                                    : "bg-white border-gray-300"
                                }`}
                            onPress={() => setRole(USER_ROLES.PATIENT)}
                        >
                            <Text
                                className={`text-center font-semibold ${role === USER_ROLES.PATIENT ? "text-blue-600" : "text-gray-700"
                                    }`}
                            >
                                Patient
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            className={`flex-1 rounded-lg py-4 border-2 ${role === USER_ROLES.DOCTOR
                                    ? "bg-blue-50 border-blue-600"
                                    : "bg-white border-gray-300"
                                }`}
                            onPress={() => setRole(USER_ROLES.DOCTOR)}
                        >
                            <Text
                                className={`text-center font-semibold ${role === USER_ROLES.DOCTOR ? "text-blue-600" : "text-gray-700"
                                    }`}
                            >
                                Doctor
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Name */}
                <View className="mb-4">
                    <Text className="text-sm font-medium text-gray-700 mb-2">Full Name</Text>
                    <TextInput
                        className="border border-gray-300 rounded-lg px-4 py-3 text-base"
                        placeholder="Dr. John Doe"
                        value={name}
                        onChangeText={setName}
                        editable={!loading}
                    />
                </View>

                {/* Email */}
                <View className="mb-4">
                    <Text className="text-sm font-medium text-gray-700 mb-2">Email</Text>
                    <TextInput
                        className="border border-gray-300 rounded-lg px-4 py-3 text-base"
                        placeholder="your@email.com"
                        value={email}
                        onChangeText={setEmail}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        editable={!loading}
                    />
                </View>

                {/* Phone */}
                <View className="mb-4">
                    <Text className="text-sm font-medium text-gray-700 mb-2">Phone</Text>
                    <TextInput
                        className="border border-gray-300 rounded-lg px-4 py-3 text-base"
                        placeholder="+880 1XXX-XXXXXX"
                        value={phone}
                        onChangeText={setPhone}
                        keyboardType="phone-pad"
                        editable={!loading}
                    />
                </View>

                {/* Password */}
                <View className="mb-4">
                    <Text className="text-sm font-medium text-gray-700 mb-2">Password</Text>
                    <TextInput
                        className="border border-gray-300 rounded-lg px-4 py-3 text-base"
                        placeholder="Min. 8 characters"
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry
                        editable={!loading}
                    />
                </View>

                {/* Confirm Password */}
                <View className="mb-6">
                    <Text className="text-sm font-medium text-gray-700 mb-2">Confirm Password</Text>
                    <TextInput
                        className="border border-gray-300 rounded-lg px-4 py-3 text-base"
                        placeholder="Re-enter password"
                        value={confirmPassword}
                        onChangeText={setConfirmPassword}
                        secureTextEntry
                        editable={!loading}
                    />
                </View>

                {/* Register Button */}
                <TouchableOpacity
                    className={`rounded-lg py-4 mb-4 ${loading ? "bg-blue-300" : "bg-blue-600"}`}
                    onPress={handleRegister}
                    disabled={loading}
                >
                    <Text className="text-white text-center font-semibold text-base">
                        {loading ? "Creating Account..." : "Create Account"}
                    </Text>
                </TouchableOpacity>

                {/* Login Link */}
                <View className="flex-row justify-center mb-8">
                    <Text className="text-gray-600">Already have an account? </Text>
                    <TouchableOpacity onPress={() => router.push("/auth/login")}>
                        <Text className="text-blue-600 font-semibold">Sign In</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </ScrollView>
    );
}
