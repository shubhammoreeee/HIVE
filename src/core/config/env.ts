const apiUrl = process.env.EXPO_PUBLIC_API_URL

if(!apiUrl){
    throw new Error(
        "EXPO_PUBLIC_API_URL is missing. Check your .env file."
    );
}
export const API_BASE_URL = apiUrl.replace(/\/+$/, "")