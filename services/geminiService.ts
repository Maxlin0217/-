
import { GoogleGenAI, Type } from "@google/genai";
import { Load, Truck, RouteMatch } from "../types";

export class GeminiService {
  constructor() {}

  async matchLoads(truck: Truck, availableLoads: Load[]): Promise<RouteMatch[]> {
    // Create a new GoogleGenAI instance right before making an API call to ensure it always uses the most up-to-date API key.
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    const prompt = `
      作為一名精通台灣物流市場的專業調度 AI 專家，請針對以下司機狀態進行「深度媒合分析」。
      你的目標是最大化司機的每小時收益，同時最小化空車行駛里程（Deadhead）。

      司機當前車輛規格與狀態:
      - 貨車類型: ${truck.truckType} (台灣規格)
      - 當前座標: ${truck.currentLocation.name} (${truck.currentLocation.lat}, ${truck.currentLocation.lng})
      - 剩餘容量: ${truck.capacityWeight}kg 載重 / ${truck.capacityPallets} 棧板空間
      - 評分: ${truck.rating} 顆星

      待媒合貨源清單 (含起訖點、重量、棧板數、運費):
      ${JSON.stringify(availableLoads, null, 2)}

      請根據以下邏輯計算媒合度：
      1. 距離係數：司機與「貨物起點」的距離。若起點就在司機附近，分數提高。
      2. 路線契合度：分析「貨物目的地」是否位於司機預計前往的大方向上（例如都在國道一號或國道三號沿線）。
      3. 容量利用率：該貨物是否能完美填補司機目前的剩餘棧板空間。
      4. 空車補償：若是「回頭車」性質，請評估該運費是否足以覆蓋回程油耗成本。
      
      輸出要求：
      - 效率分數 (0-100)：結合上述因素的綜合指標。
      - 額外里程數 (km)：從司機現點到取貨點，再到送貨點，相比最直接路線增加的公里數。
      - 預估淨利 (TWD)：運費減去預估油耗（以台灣油價與該噸位貨車平均油耗估算）。
      - 推薦原因：必須具體提到地點關係，例如「起點距離僅 5km，且終點位於您回程必經的國道交流道旁」。
    `;

    try {
      // 使用 gemini-3-pro-preview 處理複雜推理與地理邏輯
      const response = await ai.models.generateContent({
        model: "gemini-3-pro-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                loadId: { type: Type.STRING },
                efficiencyScore: { type: Type.NUMBER, description: "0-100 的綜合評分" },
                additionalKilometers: { type: Type.NUMBER, description: "繞路里程" },
                estimatedProfit: { type: Type.NUMBER, description: "扣除成本後的淨利" },
                explanation: { type: Type.STRING, description: "專業的推薦理據" }
              },
              required: ["loadId", "efficiencyScore", "additionalKilometers", "estimatedProfit", "explanation"]
            }
          }
        }
      });

      // Directly access .text property from GenerateContentResponse
      const text = response.text || "[]";
      // 確保回傳內容是乾淨的 JSON
      const cleanedJson = text.replace(/```json|```/g, "").trim();
      return JSON.parse(cleanedJson);
    } catch (error) {
      console.error("AI Matching Logic Error:", error);
      // 若 AI 失敗，回傳一個基礎的空列表或預設值
      return [];
    }
  }
}
