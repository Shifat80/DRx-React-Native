import { BUCKETS, APPWRITE_PROJECT_ID, APPWRITE_ENDPOINT } from "./config";
import { account } from "./appwrite";

/**
 * Storage Service - Handle file uploads for React Native
 * Uses direct REST API calls since web SDK doesn't support RN file uploads
 */

// Upload profile photo using REST API
export async function uploadProfilePhoto(file: {
    uri: string;
    name: string;
    type: string;
}): Promise<string> {
    try {
        // Generate unique file ID
        const fileId = `photo_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

        // Get current session for auth
        const session = await account.getSession("current");

        // Create FormData for React Native
        const formData = new FormData();
        formData.append("fileId", fileId);
        formData.append("file", {
            uri: file.uri,
            name: file.name,
            type: file.type,
        } as any);

        // Upload using fetch to Appwrite REST API
        const response = await fetch(
            `${APPWRITE_ENDPOINT}/storage/buckets/${BUCKETS.PROFILE_PHOTOS}/files`,
            {
                method: "POST",
                headers: {
                    "X-Appwrite-Project": APPWRITE_PROJECT_ID,
                    "X-Appwrite-Response-Format": "1.6.0",
                },
                body: formData,
                credentials: "include",
            }
        );

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || "Upload failed");
        }

        const result = await response.json();
        return result.$id;
    } catch (error) {
        console.error("Error uploading profile photo:", error);
        throw error;
    }
}

// Get photo preview URL
export function getPhotoUrl(fileId: string, width: number = 200, height: number = 200): string {
    if (!fileId) return "";

    return `${APPWRITE_ENDPOINT}/storage/buckets/${BUCKETS.PROFILE_PHOTOS}/files/${fileId}/preview?width=${width}&height=${height}&project=${APPWRITE_PROJECT_ID}`;
}

// Get photo view URL (full size)
export function getPhotoViewUrl(fileId: string): string {
    if (!fileId) return "";

    return `${APPWRITE_ENDPOINT}/storage/buckets/${BUCKETS.PROFILE_PHOTOS}/files/${fileId}/view?project=${APPWRITE_PROJECT_ID}`;
}
