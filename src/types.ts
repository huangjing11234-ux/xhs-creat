/**
 * Types for Xiaohongshu Mindfulness Video Generator
 */

export type MindfulnessTopic = 
  | 'sleep'      // 睡前助眠
  | 'morning'    // 晨起唤醒
  | 'workstress' // 职场减压
  | 'anxiety'    // 焦虑静心
  | 'focus'      // 专注提升
  | 'selflove'   // 自我接纳
  | 'custom';    // 自定义主题

export type MindfulnessTone =
  | 'healing'    // 温柔治愈
  | 'zen'        // 禅意幽远
  | 'poetic'     // 诗意空灵
  | 'confident'; // 坚定力量

export interface MindfulnessCriteria {
  topic: MindfulnessTopic;
  customTopicText?: string;
  tone: MindfulnessTone;
  duration: number; // in seconds (30, 60, 90)
}

export interface ContentPlan {
  title: string;
  concept: string;
  pacing: string;
  colorPalette: string[]; // List of HEX colors (e.g. ["#1e293b", "#38bdf8"])
  subtopics: string[];
}

export interface Scene {
  index: number;
  duration: number; // in seconds
  voiceover: string; // The full narration text for this segment
  subtitles: string[]; // Divided lines to show sequentially
  visualDescription: string; // Prompt for AI image and video description
  breathGuide: 'inhale' | 'hold' | 'exhale' | 'none'; // Guided breathing indicator
  textKeywords: string[]; // Important keywords for text effect
}

export interface VideoScript {
  title: string;
  pacing: string;
  colorPalette: string[];
  intro: string;
  scenes: Scene[];
  hashtags: string;
}

export interface StoryboardFrame {
  sceneIndex: number;
  imageUrl: string;
  prompt: string;
  voiceover: string;
  subtitles: string[];
  breathGuide: string;
  isGenerating?: boolean;
  error?: string;
}
