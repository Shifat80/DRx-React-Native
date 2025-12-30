import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, Alert } from "react-native";
import { useRouter } from "expo-router";
import { login } from "@/lib/auth";

export default function LoginScreen() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleLogin = async () => {
        if (!email || !password) {
            Alert.alert("Error", "Please fill in all fields");
            return;
        }

        setLoading(true);
        try {
            await login({ email, password });
            // Navigation will be handled by _layout after checking user role
            router.replace("/");
        } catch (error: any) {
            Alert.alert("Login Failed", error.message || "Invalid credentials");
        } finally {
            setLoading(false);
        }
    };

    return (
        <View className="flex-1 bg-white p-6 justify-center">
            <View className="mb-8">
                <Text className="text-3xl font-bold text-gray-900 mb-2">Welcome Back</Text>
                <Text className="text-gray-600">Sign in to continue to DRX</Text>
            </View>

            <View className="mb-6">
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

            <View className="mb-6">
                <Text className="text-sm font-medium text-gray-700 mb-2">Password</Text>
                <TextInput
                    className="border border-gray-300 rounded-lg px-4 py-3 text-base"
                    placeholder="••••••••"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                    editable={!loading}
                />
            </View>

            <TouchableOpacity
                className={`rounded-lg py-4 ${loading ? "bg-blue-300" : "bg-blue-600"}`}
                onPress={handleLogin}
                disabled={loading}
            >
                <Text className="text-white text-center font-semibold text-base">
                    {loading ? "Signing in..." : "Sign In"}
                </Text>
            </TouchableOpacity>

            <View className="flex-row justify-center mt-6">
                <Text className="text-gray-600">Don't have an account? </Text>
                <TouchableOpacity onPress={() => router.push("/(auth)/register")}>
                    <Text className="text-blue-600 font-semibold">Sign Up</Text>
                </TouchableOpacity>
            </View>

            <TouchableOpacity
                className="mt-4"
                onPress={() => Alert.alert("Coming Soon", "Password recovery will be available soon.")}
            >
                <Text className="text-blue-600 text-center">Forgot Password?</Text>
            </TouchableOpacity>
        </View>
    );
}
