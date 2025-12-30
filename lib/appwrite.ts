import { Client, Account, Databases, Storage, ID } from "appwrite";
import "react-native-url-polyfill/auto";
import { APPWRITE_ENDPOINT, APPWRITE_PROJECT_ID } from "./config";

// Initialize Appwrite Client
export const client = new Client()
    .setProject(APPWRITE_PROJECT_ID)
    .setEndpoint(APPWRITE_ENDPOINT);

// Initialize Services
export const account = new Account(client);
export const databases = new Databases(client);
export const storage = new Storage(client);

// Export ID generator
export { ID };
