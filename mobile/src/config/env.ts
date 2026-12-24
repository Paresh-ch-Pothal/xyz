function required(value: string | undefined, name: string): string {
    if (!value) throw new Error(`${name} is missing in mobile/.env`)
    return value
}

export const API_URL = required(process.env.EXPO_PUBLIC_API_URL, 'EXPO_PUBLIC_API_URL').replace(/\/$/, '')
export const GOOGLE_WEB_CLIENT_ID = required(
    process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
    'EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID',
)
export const firebaseConfig = {
    apiKey: required(process.env.EXPO_PUBLIC_FIREBASE_API_KEY, 'EXPO_PUBLIC_FIREBASE_API_KEY'),
    authDomain: required(process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN, 'EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN'),
    projectId: required(process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID, 'EXPO_PUBLIC_FIREBASE_PROJECT_ID'),
    appId: required(process.env.EXPO_PUBLIC_FIREBASE_APP_ID, 'EXPO_PUBLIC_FIREBASE_APP_ID'),
}