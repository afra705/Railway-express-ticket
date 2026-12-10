import 'dotenv/config';

const getEnvValue = (key:string)=>{
    const value = process.env[key];
    return value
}

export const getGeminiKey = ()=>{
    const values = {
        gemini_api_key: getEnvValue('GEMINI_API_KEY'),
        gemini_model: getEnvValue('GEMINI_AI_MODEL') || 'gemini-3.5-flash-lite'
    }
    
    return values
}


export const env = {
    mongo_user: process.env.DB_USER
}