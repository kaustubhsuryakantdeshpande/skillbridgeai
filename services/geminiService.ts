
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, Skill, ExternalJob, MarketInsights, Course } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeCareerFit = async (
  resumeData: { data?: string; mimeType?: string; text?: string },
  jobDescription: string,
  existingSkills: Skill[]
): Promise<AnalysisResult> => {
  const parts: any[] = [];
  
  if (resumeData.data && resumeData.mimeType) {
    parts.push({
      inlineData: {
        data: resumeData.data,
        mimeType: resumeData.mimeType
      }
    });
  }

  const promptText = `
    As a Senior Career Strategist, analyze this student/candidate resume against the target role.
    
    Target Role/JD:
    ${jobDescription}
    
    Skills:
    ${existingSkills.map(s => s.name).join(', ')}

    In addition to the match analysis, create a "roadmap": a list of 4 concrete steps for a student to bridge their biggest gaps.
    Return the result strictly as JSON.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: { parts: [...parts, { text: promptText }] },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          matchPercentage: { type: Type.NUMBER },
          confidenceScore: { type: Type.NUMBER },
          decision: { type: Type.STRING },
          decisionReasoning: { type: Type.STRING },
          summary: { type: Type.STRING },
          marketRoleAlignment: { type: Type.STRING },
          resumeMetrics: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                label: { type: Type.STRING },
                score: { type: Type.NUMBER },
                feedback: { type: Type.STRING }
              },
              required: ["label", "score", "feedback"]
            }
          },
          categoryDistribution: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                value: { type: Type.NUMBER }
              },
              required: ["name", "value"]
            }
          },
          gapData: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                skill: { type: Type.STRING },
                current: { type: Type.NUMBER },
                required: { type: Type.NUMBER },
                confidence: { type: Type.NUMBER },
                category: { type: Type.STRING }
              },
              required: ["skill", "current", "required", "confidence", "category"]
            }
          },
          recommendations: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                skill: { type: Type.STRING },
                action: { type: Type.STRING },
                resources: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      name: { type: Type.STRING },
                      url: { type: Type.STRING }
                    },
                    required: ["name", "url"]
                  }
                }
              },
              required: ["skill", "action", "resources"]
            }
          },
          roadmap: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                targetSkill: { type: Type.STRING },
                duration: { type: Type.STRING },
                resources: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      title: { type: Type.STRING },
                      type: { type: Type.STRING },
                      url: { type: Type.STRING }
                    },
                    required: ["title", "type", "url"]
                  }
                }
              },
              required: ["title", "description", "targetSkill", "duration", "resources"]
            }
          }
        },
        required: ["matchPercentage", "confidenceScore", "decision", "decisionReasoning", "gapData", "recommendations", "summary", "marketRoleAlignment", "resumeMetrics", "categoryDistribution", "roadmap"]
      }
    }
  });

  return JSON.parse(response.text || '{}');
};

export const getMarketInsights = async (skills: Skill[]): Promise<MarketInsights> => {
  const skillList = skills.map(s => s.name).join(', ');
  const prompt = `Based on these skills: ${skillList}, generate a market intelligence report. Include skill demand, scarcity, career paths, and overall market value. Return JSON.`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      tools: [{ googleSearch: {} }],
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          skillDemand: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                demand: { type: Type.NUMBER },
                scarcity: { type: Type.NUMBER },
                trend: { type: Type.STRING }
              }
            }
          },
          careerPaths: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                role: { type: Type.STRING },
                fit: { type: Type.NUMBER },
                salaryRange: { type: Type.STRING },
                bridgeSkills: { type: Type.ARRAY, items: { type: Type.STRING } }
              }
            }
          },
          marketSentiment: { type: Type.STRING },
          overallMarketValue: { type: Type.STRING },
          skillValueComparison: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                userLevel: { type: Type.NUMBER },
                marketAverage: { type: Type.NUMBER }
              }
            }
          }
        }
      }
    }
  });

  return JSON.parse(response.text || '{}');
};

export const findMarketJobs = async (skills: Skill[], excludedRole: string): Promise<ExternalJob[]> => {
  const skillList = skills.map(s => s.name).join(', ');
  const prompt = `Search for job postings for skills: ${skillList}. Exclude: ${excludedRole}. Format: Title | Company | Location | Platform`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: prompt,
    config: { tools: [{ googleSearch: {} }] }
  });

  const rawText = response.text || "";
  const lines = rawText.split('\n').filter(line => line.includes('|'));
  return lines.slice(0, 6).map(line => {
    const parts = line.split('|').map(p => p.trim());
    return {
      title: parts[0] || "Role",
      company: parts[1] || "Company",
      location: parts[2] || "Location",
      platform: parts[3] || "LinkedIn",
      url: `https://www.google.com/search?q=${encodeURIComponent(parts[0] + " " + parts[1])}`
    };
  });
};

export const extractSkillsFromFile = async (fileData: { data?: string; mimeType?: string; text?: string }): Promise<Skill[]> => {
  const parts: any[] = [];
  if (fileData.data && fileData.mimeType) {
    parts.push({ inlineData: { data: fileData.data, mimeType: fileData.mimeType } });
  }
  const prompt = `Extract top 8 skills. Return JSON array of objects with 'name', 'category', 'proficiency'.`;
  parts.push({ text: prompt });

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: { parts },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            category: { type: Type.STRING },
            proficiency: { type: Type.NUMBER }
          }
        }
      }
    }
  });

  return JSON.parse(response.text || '[]');
};

export const findCampusCourses = async (skills: string[]): Promise<Course[]> => {
  const prompt = `Find 5 top-rated online courses or university modules for these skills: ${skills.join(', ')}. Return JSON.`;
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      tools: [{ googleSearch: {} }],
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            provider: { type: Type.STRING },
            duration: { type: Type.STRING },
            difficulty: { type: Type.STRING },
            tags: { type: Type.ARRAY, items: { type: Type.STRING } },
            link: { type: Type.STRING }
          },
          required: ["title", "provider", "link"]
        }
      }
    }
  });
  return JSON.parse(response.text || '[]');
};
