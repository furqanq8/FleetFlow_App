
import { GoogleGenAI } from "@google/genai";
import type { Trip } from '../types';

if (!process.env.API_KEY) {
  console.warn("API_KEY environment variable not set. Gemini API calls will fail.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

export const generateTripSummary = async (trip: Trip, driverName: string, equipmentName: string): Promise<string> => {
  try {
    const prompt = `
      Generate a concise, professional summary for the following equipment trip.
      The summary should be suitable for an internal logistics report.

      Trip Details:
      - Equipment: ${equipmentName}
      - Driver: ${driverName}
      - Start Date: ${trip.startDate}
      - End Date: ${trip.endDate}
      - From: ${trip.startLocation}
      - To: ${trip.endLocation}
      - Notes: ${trip.notes || 'No additional notes.'}

      Provide a one-paragraph summary.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    
    return response.text;
  } catch (error) {
    console.error("Error generating trip summary:", error);
    return "Error: Could not generate summary. Please check your API key and connection.";
  }
};
