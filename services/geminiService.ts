
import { GoogleGenAI } from "@google/genai";
import type { Coordinates } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

export interface AISuggestion {
    title: string;
    description: string;
}

export async function getLocalSuggestions(coords: Coordinates): Promise<AISuggestion[] | null> {
    const prompt = `
        You are a local guide expert. Based on the location latitude ${coords.latitude} and longitude ${coords.longitude},
        suggest 3 interesting local events, hidden gems, or places to visit.
        Use Google Search to find up-to-date and relevant information.
        Format your response as a numbered list. Each item must have a title and a description, separated by a colon.
        Example:
        1. Sunset Picnic at Vista Point: Grab a blanket and enjoy breathtaking sunset views over the city from this scenic overlook.
        2. Artisan Coffee at The Daily Grind: Discover the best-kept coffee secret in town, known for its single-origin brews and cozy atmosphere.
        3. Explore the Old Town Market: Wander through stalls of local crafts and fresh produce at this historic weekly market.
        Do not include any other text, introduction, or conclusion. Just the list. Your response must be only the list.
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                tools: [{googleSearch: {}}],
            },
        });

        const text = response.text;
        
        const suggestions: AISuggestion[] = text
            .split('\n')
            .map(line => line.trim())
            .filter(line => /^\d+\./.test(line))
            .map(line => {
                const match = line.match(/^\d+\.\s*(.*?):\s*(.*)/);
                if (match && match[1] && match[2]) {
                    return { title: match[1].trim(), description: match[2].trim() };
                }
                return null;
            })
            .filter((item): item is AISuggestion => item !== null);
            
        if (suggestions.length === 0) {
            console.error("Could not parse AI suggestions from text:", text);
            // Fallback for unexpected format
            return [{ title: "AI Suggestion Error", description: "Could not retrieve local suggestions at this time." }];
        }

        return suggestions;

    } catch (error) {
        console.error('Error fetching AI suggestions:', error);
        return null;
    }
}
