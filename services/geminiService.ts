import { GoogleGenAI, Type } from "@google/genai";
import { StudentData, OptimizationResult } from "../types";

// Helper function to safely get API key
const getApiKey = (): string => {
  const key = process.env.API_KEY;
  if (!key) {
    console.error("API_KEY is missing from environment variables.");
    throw new Error("API Key missing");
  }
  return key;
};

export const generateOptimization = async (data: StudentData): Promise<OptimizationResult> => {
  const ai = new GoogleGenAI({ apiKey: getApiKey() });

  const prompt = `
    Đóng vai trò là TimePilot AI - trợ lý tối ưu thời gian cho học sinh.
    
    Dữ liệu học sinh:
    ${JSON.stringify(data, null, 2)}

    YÊU CẦU ĐẶC BIỆT:
    1. **Phân nhóm đối tượng (Segmentation):** Dựa vào giờ học và cách phân bổ deadline, hãy xác định "Kiểu học sinh" (Student Persona). 
       - Ví dụ: Nếu học muộn -> "Cú đêm". Nếu deadline gấp -> "Nước đến chân mới nhảy". Nếu đều đặn -> "Người kỷ luật".
       - Đưa ra chiến lược phù hợp với nhóm này.
    
    2. **Cơ chế phản hồi (Feedback Loop/Re-scheduling):** 
       - Chú ý trường "currentFeedback" trong dữ liệu. 
       - Nếu học sinh kêu "Mệt quá/Giảm tải", hãy CẮT GIẢM ngay lập tức các phiên học không quan trọng, tăng giờ nghỉ.
       - Nếu học sinh muốn "Tăng tốc", hãy lấp đầy khoảng trống bằng các phiên ôn tập ngắn.
    
    3. **Phát hiện thiên kiến (Bias Detection):** 
       - Kiểm tra xem lịch trình có thiên vị môn nào quá mức không? 
       - Đảm bảo không áp đặt tiêu chuẩn "Học sinh giỏi" lên người có năng lực khác (dựa vào stressLevel).
       - Viết một câu nhận xét chứng minh sự công bằng của lịch trình này.

    4. **Tạo Lịch trình & Bản đồ áp lực:**
       - Tính toán điểm áp lực (0-100) mỗi ngày.
       - Tạo lịch trình chi tiết (Timeline).
       - Cảnh báo nếu quá tải (>85 điểm).

    Định dạng đầu ra JSON bắt buộc:
  `;

  // Define strict output schema
  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      studentPersona: {
        type: Type.OBJECT,
        properties: {
          type: { type: Type.STRING },
          description: { type: Type.STRING },
          strategy: { type: Type.STRING }
        },
        required: ["type", "description", "strategy"]
      },
      biasCheck: { type: Type.STRING },
      pressureMap: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            day: { type: Type.STRING },
            score: { type: Type.NUMBER },
            reason: { type: Type.STRING }
          },
          required: ["day", "score", "reason"]
        }
      },
      timeline: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            day: { type: Type.STRING },
            focusScore: { type: Type.NUMBER },
            events: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  time: { type: Type.STRING },
                  activity: { type: Type.STRING },
                  type: { type: Type.STRING, enum: ["class", "study", "break", "deadline"] },
                  description: { type: Type.STRING },
                  duration: { type: Type.NUMBER }
                },
                required: ["time", "activity", "type", "description", "duration"]
              }
            }
          },
          required: ["day", "events", "focusScore"]
        }
      },
      suggestions: {
        type: Type.ARRAY,
        items: { type: Type.STRING }
      },
      overloadWarning: { type: Type.STRING }
    },
    required: ["studentPersona", "biasCheck", "pressureMap", "timeline", "suggestions"]
  };

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as OptimizationResult;
    } else {
      throw new Error("Empty response from AI");
    }
  } catch (error) {
    console.error("Gemini optimization failed:", error);
    throw error;
  }
};