import { GoogleGenAI, Type, GenerateContentResponse, Modality } from "@google/genai";

// Use API key directly from environment as per guidelines
const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

export const geminiService = {
  // Complex chat with search and thinking
  async chatWithThinking(prompt: string, history: any[] = []) {
    const ai = getAI();
    return await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: [
        ...history,
        { role: 'user', parts: [{ text: prompt }] }
      ],
      config: {
        thinkingConfig: { thinkingBudget: 32768 },
        tools: [{ googleSearch: {} }]
      },
    });
  },

  // Universal Conversion Service
  async convertContent(input: string, targetFormat: string, sourceType: string = 'unknown') {
    const ai = getAI();
    const prompt = `You are a universal logic converter. Convert the following ${sourceType} input into valid, high-quality ${targetFormat} output. 
    If it's code, translate it accurately preserving logic. 
    If it's data (JSON/YAML/etc), transform it. 
    If it's binary-like (Hex/Base64), decode it into the readable structure or code.
    
    Input:
    ${input}`;

    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 4000 }
      }
    });
    return response.text;
  },

  // Fast response
  async fastResponse(prompt: string) {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-flash-lite-latest',
      contents: prompt,
    });
    return response.text;
  },

  // Analysis of Image/Video
  async analyzeMedia(prompt: string, mediaData: { data: string, mimeType: string }[], isVideo: boolean = false) {
    const ai = getAI();
    const parts = mediaData.map(m => ({
      inlineData: m
    }));
    parts.push({ text: prompt } as any);

    return await ai.models.generateContent({
      model: isVideo ? "gemini-3-pro-preview" : "gemini-3-pro-preview",
      contents: { parts },
    });
  },

  // Image Generation (Nano Banana Pro)
  async generateImage(prompt: string, aspectRatio: string, size: string) {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-image-preview',
      contents: { parts: [{ text: prompt }] },
      config: {
        imageConfig: {
          aspectRatio: aspectRatio as any,
          imageSize: size as any
        }
      },
    });
    
    for (const part of response.candidates?.[0]?.content.parts || []) {
      if (part.inlineData) return `data:image/png;base64,${part.inlineData.data}`;
    }
    return null;
  },

  // Image Editing (Nano Banana Lite)
  async editImage(prompt: string, base64Image: string, mimeType: string) {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          { inlineData: { data: base64Image, mimeType } },
          { text: prompt }
        ]
      },
    });
    
    for (const part of response.candidates?.[0]?.content.parts || []) {
      if (part.inlineData) return `data:image/png;base64,${part.inlineData.data}`;
    }
    return null;
  },

  // Video Generation (Veo)
  async generateVideo(prompt: string, aspectRatio: '16:9' | '9:16', image?: { data: string, mimeType: string }) {
    const ai = getAI();
    const payload: any = {
      model: 'veo-3.1-fast-generate-preview',
      prompt,
      config: {
        numberOfVideos: 1,
        resolution: '1080p',
        aspectRatio
      }
    };

    if (image) {
      payload.image = {
        imageBytes: image.data,
        mimeType: image.mimeType
      };
    }

    let operation = await ai.models.generateVideos(payload);
    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 10000));
      operation = await ai.operations.getVideosOperation({ operation: operation });
    }

    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (!downloadLink) return null;
    
    const response = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
    const blob = await response.blob();
    return URL.createObjectURL(blob);
  },

  // TTS
  async textToSpeech(text: string) {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    });
    return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  },

  // Maps Grounding (Gemini 2.5 Flash)
  async searchMaps(query: string, location?: { lat: number, lng: number }) {
    const ai = getAI();
    return await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: query,
      config: {
        tools: [{ googleMaps: {} }],
        toolConfig: location ? {
          retrievalConfig: {
            latLng: {
              latitude: location.lat,
              longitude: location.lng
            }
          }
        } : undefined
      },
    });
  }
};