import { GoogleGenAI, Modality, GenerateContentResponse } from "@google/genai";
import { fileToGenerativePart } from '../utils/fileUtils';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

export async function generatePromptFromImage(referenceFile: File): Promise<string> {
    try {
      const imagePart = await fileToGenerativePart(referenceFile);
      const prompt = `Analyze the provided image and generate a detailed, descriptive prompt for an image generation model. The prompt should capture the essence of the image's style, atmosphere, and composition. Describe the background, environment, lighting (e.g., 'golden hour lighting', 'dramatic studio lighting'), color palette, and the subject's clothing and pose. **Crucially, do not describe the person's face or any identifiable facial features.** The output should be a single, concise paragraph that can be used to create a new image in the same style. Example: 'A portrait of a person in a vintage leather jacket, standing on a neon-lit city street at night. The background is a blur of colorful bokeh from streetlights. The lighting is dramatic and cinematic, with strong highlights and deep shadows. The mood is mysterious and cool.'`;
  
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: { parts: [imagePart, { text: prompt }] },
      });
  
      const text = response.text;
      if (!text) {
        throw new Error("AI model failed to generate a descriptive prompt.");
      }
      return text;
    } catch (error) {
      console.error("Error generating prompt from image:", error);
      if (error instanceof Error) {
          throw new Error(`Failed to generate prompt: ${error.message}`);
      }
      throw new Error("An unknown error occurred while communicating with the AI model.");
    }
}

export async function improvePrompt(originalPrompt: string): Promise<string> {
  try {
    const prompt = `You are an expert in image generation prompts. Your task is to revise and enhance the following user-provided prompt. Preserve the original core subject and feeling, but enrich it by adding specific, evocative details about professional lighting techniques (e.g., 'Rembrandt lighting', 'cinematic volumetric lighting'), camera angles (e.g., 'low-angle shot', 'dutch angle'), composition, and overall image quality (e.g., 'photorealistic', '8k', 'sharp focus', 'Unreal Engine 5 render style'). Make the prompt more dramatic and visually interesting.

    Original Prompt: "${originalPrompt}"
    
    Return only the new, improved prompt as a single paragraph.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    const text = response.text;
    if (!text) {
      throw new Error("AI model failed to improve the prompt.");
    }
    return text.trim();
  } catch (error) {
    console.error("Error improving prompt:", error);
    if (error instanceof Error) {
        throw new Error(`Failed to improve prompt: ${error.message}`);
    }
    throw new Error("An unknown error occurred while communicating with the AI model.");
  }
}

export async function applyPromptToFaceImage(
  faceFile: File,
  prompt: string
): Promise<{ imageDataBase64: string | null; altText: string | null }> {
  try {
    const facePart = await fileToGenerativePart(faceFile);

    const modelPrompt = `
      Your task is to edit the provided image of a person's face. You must follow these instructions with extreme care:
      1.  **Preserve the Face**: The person's face, including all their unique features, skin tone, and facial structure, must be preserved perfectly. Do not alter the face in any way.
      2.  **Apply New Style**: Recreate the entire image *around* the original face according to the following description: "${prompt}". This includes changing the background, clothing, hair style, and lighting to match the description.
      3.  **Seamless Integration**: The final result should be a seamless, photorealistic portrait where the original person appears to be naturally in the new environment described.

      Generate only the final, edited image. Also, provide a short, descriptive alt text for the generated image.
    `;
    
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image-preview',
      contents: {
        parts: [
          facePart,
          { text: modelPrompt }
        ],
      },
      config: {
        responseModalities: [Modality.IMAGE, Modality.TEXT],
      },
    });

    let imageDataBase64: string | null = null;
    let altText: string | null = null;

    if (response.candidates && response.candidates.length > 0) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData && part.inlineData.data) {
          imageDataBase64 = part.inlineData.data;
        } else if (part.text) {
          altText = part.text;
        }
      }
    }

    if (!imageDataBase64) {
        throw new Error("AI model did not return an image. It may have refused the request due to safety policies. Try with different images.");
    }
    
    return { imageDataBase64, altText };
  } catch (error) {
    console.error("Error applying prompt to face image:", error);
    if (error instanceof Error) {
        throw new Error(`Failed to generate image: ${error.message}`);
    }
    throw new Error("An unknown error occurred while communicating with the AI model.");
  }
}