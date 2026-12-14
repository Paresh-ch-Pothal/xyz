import 'dotenv/config'

function required(name: string): string {
    const value = process.env[name]
    if (!value) throw new Error(`${name} is missing in .env`)
    return value
}

export const env = {
    port: Number(process.env.PORT) || 4000,
    mongoUri: required('MONGODB_URI'),
    firebaseProjectId: required('FIREBASE_PROJECT_ID'),
    clientUrl: required('CLIENT_URL'),
}