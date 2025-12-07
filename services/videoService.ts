import { GoogleGenAI } from "@google/genai";
import { VideoConfig } from "../types";

// Helper to download video content
const fetchVideoBlob = async (url: string): Promise<string> => {
  const apiKey = process.env.API_KEY;
  const response = await fetch(`${url}&key=${apiKey}`);
  if (!response.ok) {
    throw new Error(`Failed to fetch video: ${response.statusText}`);
  }
  const blob = await response.blob();
  return URL.createObjectURL(blob);
};

export const generateVideo = async (
  prompt: string,
  config: VideoConfig
): Promise<string> => {
  // Always create a new instance to ensure we have the latest key if it changed
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  let operation = await ai.models.generateVideos({
    model: config.model,
    prompt: prompt,
    config: {
      numberOfVideos: 1,
      resolution: config.resolution,
      aspectRatio: config.aspectRatio,
    }
  });

  // Polling loop
  while (!operation.done) {
    // Wait 5 seconds before checking again
    await new Promise(resolve => setTimeout(resolve, 5000));
    operation = await ai.operations.getVideosOperation({ operation: operation });
  }

  if (operation.error) {
    throw new Error(operation.error.message || "Unknown error occurred during video generation");
  }

  const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
  
  if (!videoUri) {
    throw new Error("No video URI returned from the API");
  }

  // Fetch the actual video content to avoid auth issues in <video> tag
  return await fetchVideoBlob(videoUri);
};