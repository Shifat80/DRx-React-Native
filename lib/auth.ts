import { account, databases, ID } from "./appwrite";
import { DATABASE_ID, COLLECTIONS, USER_ROLES } from "./config";
import type { UserProfile, RegisterData, LoginCredentials, UserRole } from "@/types/models";
import { Models } from "appwrite";

/**
 * Authentication Service
 */

import * as Linking from 'expo-linking';

// Register a new user
export async function register(data: RegisterData) {
    try {
        // 1. Create Appwrite account
        const newAccount = await account.create(
            ID.unique(),
            data.email,
            data.password,
            data.name
        );

        // 2. Send verification email
        // Use Expo Linking to generate the correct redirect URL
        const redirectUrl = Linking.createURL('/verify');
        await account.createVerification(redirectUrl);

        // 3. Create user profile
        const userProfile = await databases.createDocument(
            DATABASE_ID,
            COLLECTIONS.USERS_PROFILE,
            newAccount.$id,
            {
                userId: newAccount.$id,
                role: data.role,
                name: data.name,
                phone: data.phone,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
            }
        );

        return { account: newAccount, profile: userProfile };
    } catch (error) {
        console.error("Registration error:", error);
        throw error;
    }
}

// Login user
export async function login(credentials: LoginCredentials) {
    try {
        const session = await account.createEmailPasswordSession(
            credentials.email,
            credentials.password
        );
        return session;
    } catch (error) {
        console.error("Login error:", error);
        throw error;
    }
}

// Logout user
export async function logout() {
    try {
        await account.deleteSession("current");
    } catch (error) {
        console.error("Logout error:", error);
        throw error;
    }
}

// Get current user
export async function getCurrentUser(): Promise<Models.User<Models.Preferences> | null> {
    try {
        return await account.get();
    } catch (error) {
        return null;
    }
}

// Get user profile
export async function getUserProfile(userId: string): Promise<UserProfile | null> {
    try {
        const profile = await databases.getDocument(
            DATABASE_ID,
            COLLECTIONS.USERS_PROFILE,
            userId
        );
        return profile as unknown as UserProfile;
    } catch (error) {
        console.error("Error fetching user profile:", error);
        return null;
    }
}

// Check if user is authenticated
export async function isAuthenticated(): Promise<boolean> {
    try {
        await account.get();
        return true;
    } catch {
        return false;
    }
}

// Get user role
export async function getUserRole(): Promise<UserRole | null> {
    try {
        const user = await getCurrentUser();
        if (!user) return null;

        const profile = await getUserProfile(user.$id);
        return profile?.role || null;
    } catch (error) {
        console.error("Error getting user role:", error);
        return null;
    }
}

// Update user profile
export async function updateUserProfile(
    userId: string,
    data: Partial<UserProfile>
) {
    try {
        const updatedProfile = await databases.updateDocument(
            DATABASE_ID,
            COLLECTIONS.USERS_PROFILE,
            userId,
            {
                ...data,
                updatedAt: new Date().toISOString(),
            }
        );
        return updatedProfile;
    } catch (error) {
        console.error("Error updating profile:", error);
        throw error;
    }
}

// Verify email with OTP code
export async function verifyEmail(userId: string, secret: string) {
    try {
        await account.updateVerification(userId, secret);
        return true;
    } catch (error) {
        console.error("Verification error:", error);
        throw error;
    }
}

// Send password recovery email
export async function recoverPassword(email: string) {
    try {
        const redirectUrl = Linking.createURL('/reset-password');
        await account.createRecovery(
            email,
            redirectUrl
        );
        return true;
    } catch (error) {
        console.error("Password recovery error:", error);
        throw error;
    }
}

// Reset password with recovery token
export async function resetPassword(
    userId: string,
    secret: string,
    password: string
) {
    try {
        await account.updateRecovery(userId, secret, password);
        return true;
    } catch (error) {
        console.error("Password reset error:", error);
        throw error;
    }
}
