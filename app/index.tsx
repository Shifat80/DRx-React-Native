import { View, Text, ActivityIndicator } from "react-native";
import { Redirect } from "expo-router";
import { useEffect, useState } from "react";
import { getCurrentUser, getUserProfile } from "@/lib/auth";

export default function IndexScreen() {
  const [isLoading, setIsLoading] = useState(true);
  const [redirect, setRedirect] = useState<string | null>(null);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const user = await getCurrentUser();
      if (user) {
        // User is logged in, check if they have a profile
        const profile = await getUserProfile(user.$id);

        if (profile) {
          // Has profile, redirect based on role
          if (profile.role === "patient") {
            setRedirect("/(patient)/home");
          } else if (profile.role === "doctor") {
            setRedirect("/(doctor)/dashboard");
          } else {
            // Unknown role, go to login
            setRedirect("/(auth)/login");
          }
        } else {
          // No profile yet, go to profile setup
          setRedirect("/(auth)/profile-setup");
        }
      } else {
        // Not logged in, go to login
        setRedirect("/(auth)/login");
      }
    } catch (error) {
      console.error("Auth check failed:", error);
      setRedirect("/(auth)/login");
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#fff" }}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading DRX...</Text>
      </View>
    );
  }

  if (redirect) {
    return <Redirect href={redirect as any} />;
  }

  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#fff" }}>
      <Text style={{ color: "#6b7280" }}>Redirecting...</Text>
    </View>
  );
}
