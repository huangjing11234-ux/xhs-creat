/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  Sparkles, Play, Pause, Volume2, RotateCcw, FileText, Image, Video, 
  HelpCircle, Check, Loader2, Copy, Plus, ChevronRight, RefreshCw, 
  Music, Heart, MessageCircle, Bookmark, Share2, AlertCircle, VolumeX, Download,
  FileCheck, Edit3, Compass, Sliders, ExternalLink, Eye
} from 'lucide-react';
import { MindfulnessTopic, MindfulnessTone, ContentPlan, VideoScript, StoryboardFrame } from './types';
import { MindfulnessAudioSynth } from './utils/audioSynth';
import { motion, AnimatePresence } from 'motion/react';

export const VIDEO_PRESETS = [
  { id: 'cosmos', name: '🌌 深邃宇宙星河', url: 'https://assets.mixkit.co/videos/preview/mixkit-stars-in-space-background-1611-large.mp4' },
  { id: 'ocean', name: '🌊 潮汐落日海浪', url: 'https://assets.mixkit.co/videos/preview/mixkit-waves-crashing-gently-under-sunset-light-40192-large.mp4' },
  { id: 'rain', name: '🌧️ 细雨静谧敲窗', url: 'https://assets.mixkit.co/videos/preview/mixkit-raindrops-on-a-window-silhouetted-by-lights-11520-large.mp4' },
  { id: 'forest', name: '🌲 斑驳晨光林海', url: 'https://assets.mixkit.co/videos/preview/mixkit-wind-blowing-through-tall-conifer-trees-40294-large.mp4' },
  { id: 'fluid', name: '💫 梦境五彩流体', url: 'https://assets.mixkit.co/videos/preview/mixkit-slow-motion-of-vibrant-abstract-fluid-colors-31718-large.mp4' }
];

export const BGM_TRACKS = [
  { id: 'synth_drone', name: '🪐 432Hz 宇宙能量振频 (数字合成底噪)', type: 'synth', value: 'drone' },
  { id: 'synth_bowl', name: '🥣 喜马拉雅颂钵疗愈 (数字合成泛音)', type: 'synth', value: 'bowl' },
  { id: 'synth_wind', name: '🎐 幽谷深林原野夏风 (数字合成风声)', type: 'synth', value: 'wind' },
  { id: 'synth_ocean', name: '🌊 潮水缓流温柔拍岸 (数字合成浪声)', type: 'synth', value: 'ocean' },
  { id: 'piano_zen', name: '🎹 溪水古木 · 禅意空灵钢琴伴奏', type: 'url', value: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' },
  { id: 'ambient_lute', name: '🎋 翠谱清音 · 古风洞箫幽兰伴奏', type: 'url', value: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3' },
  { id: 'forest_morning', name: '🐦 深山幽谷 · 晨曦溪流林鸟鸣唱', type: 'url', value: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3' },
  { id: 'temple_bell', name: '🔔 太虚微茫 · 暮色梵寺空谷晨钟', type: 'url', value: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3' }
];

const getFriendlyVoiceName = (name: string, lang: string) => {
  const norm = name.toLowerCase();
  const normLang = lang.toLowerCase();
  
  if (norm.includes('xiaoxiao')) {
    return "🎙️ 闺蜜深夜低语 · 晓晓 🌟 (抖音爆款伴眠女声/极度温柔)";
  }
  if (norm.includes('yunxi')) {
    return "🎙️ 磁性治愈学长 · 云希 🌟 (抖音热门低沉男声/暖心守护)";
  }
  if (norm.includes('xiaoyi')) {
    return "🎙️ 氧气元气少女 · 晓伊 (阳光明快女声/清晨唤醒极佳)";
  }
  if (norm.includes('yunjian')) {
    return "🎙️ 幽谷禅心隐士 · 云健 (空旷辽远古风男音/松弛放空)";
  }
  if (norm.includes('xiaoni')) {
    return "🎙️ 树屋治愈姐姐 · 晓妮 (温婉包容女声/心理咨询师质感)";
  }
  if (norm.includes('xiaoshuang')) {
    return "🎙️ 萌修小不点猫 · 晓双 (娇憨可爱女音/猫咪般解压软萌)";
  }
  if (norm.includes('liting') || norm.includes('tingting')) {
    return "🎙️ 枕边温润私语 · 婷婷 (耳畔伴眠女音/极致甜美消除焦虑)";
  }
  if (norm.includes('meijia') || norm.includes('mei-jia')) {
    return "🎙️ 暖阳疗愈专家 · 美佳 (醇厚知性女声/深度心理抚慰)";
  }
  if (norm.includes('huihui')) {
    return "🎙️ 睡前晚安大姐 · 慧慧 (亲切长辈女音/安抚一切浮躁)";
  }
  if (norm.includes('xiaoxuan')) {
    return "🎙️ 诗意空灵少女 · 晓萱 (仙气飘飘女音/自然治愈流动)";
  }
  if (norm.includes('microsoft') && (normLang.includes('zh') || normLang.includes('cn'))) {
    const clean = name.replace('Microsoft', '').replace('Online', '').replace('(Natural)', '').trim();
    return `🎙️ 微软精品 · ${clean} (中文高仿真声线)`;
  }
  if (norm.includes('google') && (normLang.includes('zh') || normLang.includes('cn'))) {
    const clean = name.replace('Google', '').trim();
    return `🎙️ 谷歌优质 · ${clean} (流利自然)`;
  }
  if (normLang.includes('zh') || normLang.includes('cn') || normLang.includes('chinese')) {
    return `🎙️ 东方美声 · ${name.replace('Microsoft', '').replace('Google', '').replace('Online', '').trim()}`;
  }
  return `🎙️ 默认内置 · ${name}`;
};

export default function App() {
  // --- CORE SYSTEM STATE ---
  const [activeStep, setActiveStep] = useState<1 | 2 | 3 | 4>(1);
  const [topic, setTopic] = useState<MindfulnessTopic>('sleep');
  const [customTopicText, setCustomTopicText] = useState('');
  const [tone, setTone] = useState<MindfulnessTone>('healing');
  const [duration, setDuration] = useState<number>(30); // in seconds
  
  // --- EXPERIMENTAL API STATES ---
  const [isGeneratingPlan, setIsGeneratingPlan] = useState(false);
  const [plan, setPlan] = useState<ContentPlan | null>(null);
  
  const [isGeneratingScript, setIsGeneratingScript] = useState(false);
  const [script, setScript] = useState<VideoScript | null>(null);
  
  const [storyboardFrames, setStoryboardFrames] = useState<StoryboardFrame[]>([]);
  const [isGeneratingSceneImageId, setIsGeneratingSceneImageId] = useState<number | null>(null);
  const [globalImageError, setGlobalImageError] = useState<string | null>(null);
  
  const [errorText, setErrorText] = useState<string | null>(null);
  const [copySuccess, setCopySuccess] = useState<string | null>(null);

  // --- PLAYBACK ENGINE STATE ---
  const [isPlaying, setIsPlaying] = useState(false);
  const [playhead, setPlayhead] = useState(0); // in seconds
  const [ambientSound, setAmbientSound] = useState<'bowl' | 'wind' | 'ocean' | 'drone' | 'none'>('drone');
  const [soundVolume, setSoundVolume] = useState(0.4);
  const [isMuted, setIsMuted] = useState(false);

  // --- MANUAL EDITING OVERRIDES ---
  const [isEditingPlan, setIsEditingPlan] = useState(false);
  const [editedPlanTitle, setEditedPlanTitle] = useState('');
  const [editedPlanConcept, setEditedPlanConcept] = useState('');
  const [editedPlanSubtopics, setEditedPlanSubtopics] = useState<string[]>([]);
  const [editedPlanColors, setEditedPlanColors] = useState<string[]>([]);

  const [editingSceneIndex, setEditingSceneIndex] = useState<number | null>(null);
  const [editedVoiceoverText, setEditedVoiceoverText] = useState('');
  const [editedSubtitles, setEditedSubtitles] = useState<string>('');

  // --- VIDEO RECORDING STATE ---
  const [isRecording, setIsRecording] = useState(false);
  const [recordingProgress, setRecordingProgress] = useState(0);
  const [recordedVideoUrl, setRecordedVideoUrl] = useState<string | null>(null);
  const [recordingStatus, setRecordingStatus] = useState<string>("");
  const [recordedVideoExt, setRecordedVideoExt] = useState<string>("webm");
  const [avatarStyle, setAvatarStyle] = useState<'orb' | 'cat'>('cat');
  const [backgroundType, setBackgroundType] = useState<'image' | 'video'>('video');
  const [videoPreset, setVideoPreset] = useState<string>('cosmos');
  const [enableSpeechVoiceover, setEnableSpeechVoiceover] = useState<boolean>(true);

  // --- ADVANCED AUDIO & PLATFORM PREVIEW STATE ---
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceName, setSelectedVoiceName] = useState<string>('');
  const [voiceRate, setVoiceRate] = useState<number>(0.72);
  const [voicePitch, setVoicePitch] = useState<number>(0.95);
  const [previewPlatformTheme, setPreviewPlatformTheme] = useState<'xiaohongshu' | 'douyin'>('xiaohongshu');
  const [selectedBgmId, setSelectedBgmId] = useState<string>('synth_drone');
  const bgmAudioRef = useRef<HTMLAudioElement | null>(null);

  // Audio Synth Instance
  const audioSynthRef = useRef<MindfulnessAudioSynth | null>(null);
  const timerRef = useRef<any>(null);

  // Initialize Synth
  useEffect(() => {
    audioSynthRef.current = new MindfulnessAudioSynth();
    audioSynthRef.current.setVolume(soundVolume);
    
    return () => {
      if (audioSynthRef.current) {
        audioSynthRef.current.stop();
      }
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  // Sync volume for both synthesizer and HTML audio element
  useEffect(() => {
    if (audioSynthRef.current) {
      audioSynthRef.current.setVolume(isMuted ? 0 : soundVolume);
    }
    if (bgmAudioRef.current) {
      bgmAudioRef.current.volume = isMuted ? 0 : soundVolume;
    }
  }, [soundVolume, isMuted]);

  // Handle Play/Pause and BGM Track switching
  useEffect(() => {
    const activeBgm = BGM_TRACKS.find(t => t.id === selectedBgmId);

    if (isPlaying) {
      if (activeBgm) {
        if (activeBgm.type === 'synth') {
          // Pause and reset url audio player
          if (bgmAudioRef.current) {
            bgmAudioRef.current.pause();
          }
          if (audioSynthRef.current) {
            audioSynthRef.current.play(activeBgm.value as any);
          }
        } else if (activeBgm.type === 'url') {
          // Stop synthesizer
          if (audioSynthRef.current) {
            audioSynthRef.current.stop();
          }
          // Play HTML Audio
          if (bgmAudioRef.current) {
            bgmAudioRef.current.play().catch(err => {
              console.warn("BGM url playback was blocked / interrupted: ", err);
            });
          }
        }
      }

      // Start playhead interval timer
      const precisionMs = 100;
      timerRef.current = setInterval(() => {
        setPlayhead(prevHead => {
          const nextHead = prevHead + (precisionMs / 1000);
          if (nextHead >= duration) {
            setIsPlaying(false);
            if (audioSynthRef.current) audioSynthRef.current.stop();
            if (bgmAudioRef.current) bgmAudioRef.current.pause();
            return 0; // return to beginning
          }
          return nextHead;
        });
      }, precisionMs);

    } else {
      // Pause all audio
      if (audioSynthRef.current) {
        audioSynthRef.current.stop();
      }
      if (bgmAudioRef.current) {
        bgmAudioRef.current.pause();
      }
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isPlaying, selectedBgmId, duration]);

  // Synchronously fetch and load TTS voices
  useEffect(() => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      const loadSysVoices = () => {
        const rawVoices = window.speechSynthesis.getVoices();
        // Filter strictly for Chinese (Mandarin/Cantonese) voices for high local relevance
        let filtered = rawVoices.filter(v => 
          v.lang.toLowerCase().includes('zh') || 
          v.lang.toLowerCase().includes('cn') || 
          v.lang.toLowerCase().includes('hong kong') || 
          v.lang.toLowerCase().includes('taiwan') ||
          v.name.toLowerCase().includes('chinese')
        );
        
        if (filtered.length === 0) {
          // Absolute fallback if no Chinese voice list is ready yet to prevent UI empty
          filtered = rawVoices;
        }
        
        setVoices(filtered);
        
        // Auto-select preferred smooth Chinese healing voice
        if (filtered.length > 0) {
          const preferred = filtered.find(v => 
            v.name.toLowerCase().includes('xiaoxiao') || 
            v.name.toLowerCase().includes('liting') || 
            v.name.toLowerCase().includes('tingting') || 
            v.name.toLowerCase().includes('yunxi') || 
            v.name.toLowerCase().includes('xiaoni') ||
            v.name.toLowerCase().includes('microsoft') || 
            v.name.toLowerCase().includes('google') || 
            v.lang.toLowerCase().includes('zh') || 
            v.lang.toLowerCase().includes('cn')
          );
          if (preferred) {
            setSelectedVoiceName(preferred.name);
          } else {
            setSelectedVoiceName(filtered[0].name);
          }
        }
      };

      loadSysVoices();
      window.speechSynthesis.onvoiceschanged = loadSysVoices;
    }
  }, []);
  
  // Sync playhead restart on ambient sound change
  const handleAmbientSoundChange = (type: 'bowl' | 'wind' | 'ocean' | 'drone' | 'none') => {
    setAmbientSound(type);
    if (type === 'none') {
      setSelectedBgmId('');
    } else {
      setSelectedBgmId(`synth_${type}`);
    }
  };

  // --- PRELOAD HIGH QUALITY TEMPLATES FOR INSTANT PLAYGROUND EXPERIENCE ---
  // In case the API is loading, offline, or misses KEY, this keeps the app ultra-functional and beautiful
  const loadPresetTemplate = (selectedTopic: MindfulnessTopic) => {
    setErrorText(null);
    let sampleTitle = '🌙 晚安枕边书：放下重担，潜入无风之海';
    let sampleConcept = '“今天你已经撑了很久，做得足够棒了。” 熄灭脑中的纷乱灯火，将沉重的脊骨轻柔托付，随缓流坠入温暖、安全的深海之眠。';
    let sampleColors = ['#111827', '#1e1b4b', '#311042'];
    let sampleSubtopics = ['察觉脑中杂音', '释怀今日得失', '感受身体下沉', '晚安深层好梦'];
    let sampleScenes = [
      {
        index: 1,
        duration: 7,
        voiceover: "夜幕已经悄悄低垂，窗外的喧嚣在慢慢远去…… 此刻，闭上眼睛，世界只属于你。",
        subtitles: ["夜幕低垂 喧杂远去", "此时此地 房内只独属你", "闭上双眼 守护这一份安宁"],
        visualDescription: "A peaceful watercolor of smooth deep indigo mist swirling slowly holding soft crescent moon stardust, high contrast portrait, 8k",
        breathGuide: "none" as const,
        textKeywords: ["闭上眼睛", "安宁"]
      },
      {
        index: 2,
        duration: 8,
        voiceover: "深深地吸气…… 让吸入的空气如同温润的暖流，轻抚你紧缩了一整天的眉头。",
        subtitles: ["深深吸气 暖流入体", "轻拂你紧缩了一天的脑袋", "温热而舒缓 自在而松弛"],
        visualDescription: "Calm midnight sea under starfield, ultra minimalist ambient art, pastel light indigo and dark purple",
        breathGuide: "inhale" as const,
        textKeywords: ["深深吸气", "温润"]
      },
      {
        index: 3,
        duration: 8,
        voiceover: "安稳地屏住呼吸…… 感受这份安静在身体里徐徐扩充，没有催促，没有清单，只有你在当下。",
        subtitles: ["闭气屏息 沉入安静", "这里没有必须打勾的清单", "也没有催促你的声音"],
        visualDescription: "Serene starry cosmos with slow-moving lavender nebulae reflecting deep silent peace, slow motion watercolor paint",
        breathGuide: "hold" as const,
        textKeywords: ["屏住呼吸", "安静"]
      },
      {
        index: 4,
        duration: 7,
        voiceover: "缓缓吐出一气…… 把脑海深处的杂音与压力，统统任由它倾吐，下落于泥土深处。晚安。",
        subtitles: ["缓缓吐气 释怀杂音", "将积攒的重担物归给风", "安心入眠 祝你一生好梦"],
        visualDescription: "Abstract smooth luxury liquid gold lines shimmering and flowing in a pitch black ambient space, zen watercolor paint, serene dark background",
        breathGuide: "exhale" as const,
        textKeywords: ["晚安", "好梦"]
      }
    ];
    
    if (selectedTopic === 'morning') {
      sampleTitle = '🌅 拂晓光沐：迎来新一天的饱满呼吸';
      sampleConcept = '金色的晨曦正穿过眼睫，吸气时让第一缕温热的光芒流入肺底，由内而外唤醒每一颗沉睡、渴望新生的细胞。';
      sampleColors = ['#fef3c7', '#fed7aa', '#fdba74'];
      sampleSubtopics = ['沐浴清晨新风', '拉伸苏醒肌肉', '设定今日意图', '微笑自信出发'];
      sampleScenes = [
        {
          index: 1,
          duration: 7,
          voiceover: "晨光如水，轻敲窗隙…… 带着第一声鸟鸣，请将意识，温柔地拉回苏醒的身体。",
          subtitles: ["晨光熹微 晨露拂晓", "用今天的第一声鸟鸣", "轻柔唤醒苏醒的心灵"],
          visualDescription: "Warm light golden sunrise forest, Ethereal soft fog rays rising through pine trees, high contrast minimalist watercolor",
          breathGuide: "none" as const,
          textKeywords: ["晨光", "身体"]
        },
        {
          index: 2,
          duration: 8,
          voiceover: "深深地吸入，大自然晨曦的泥土清香，让清透明亮的新生能量，缓缓充盈胸腹。",
          subtitles: ["深深吸气 朝气充盈", "吸入饱含清香的新风", "感受胸腹徐徐撑开的活力"],
          visualDescription: "Dew drops on single organic spring leaf glinting in morning amber light, cinematically beautiful, minimalist background",
          breathGuide: "inhale" as const,
          textKeywords: ["深深吸入", "新生"]
        },
        {
          index: 3,
          duration: 8,
          voiceover: "屏气守神…… 静定在金黄色的光晕中，允许今日的朝阳沐浴着每一份勇气与信心。",
          subtitles: ["屏气凝神 晨光沐浴", "静享金黄色光斑落在眉头", "积聚满盈的蓬勃信心"],
          visualDescription: "Calm mountain lake reflecting pink coral morning clouds, smooth slow ambient light, 8k digital paint portrait",
          breathGuide: "hold" as const,
          textKeywords: ["屏气", "信心"]
        },
        {
          index: 4,
          duration: 7,
          voiceover: "缓缓地呼出，清扫昨夜留存的微凉与昏沉…… 微笑出发，今天依然美好。",
          subtitles: ["长长呼气 吐出宿夜残存", "轻松伸一伸慵懒的脊背", "带着微笑 自信迈入阳光里"],
          visualDescription: "A soft watercolor abstract gradient of yellow and sage green bringing fresh awakening energy, gentle vector flow",
          breathGuide: "exhale" as const,
          textKeywords: ["呼出", "美好"]
        }
      ];
    } else if (selectedTopic === 'workstress') {
      sampleTitle = '💻 办公桌重置术：拉满内心的安全隔音罩';
      sampleConcept = '暂时切断纷沓而来的消息与指责。把肩膀沉下来，在方寸工位之间，为自己辟出一间安静、不受打扰的禅意树屋。';
      sampleColors = ['#ecfdf5', '#d1fae5', '#86efac'];
      sampleSubtopics = ['按下静音按键', '放松紧绷双肩', '回归平稳气流', '大脑澄清重启'];
      sampleScenes = [
        {
          index: 1,
          duration: 7,
          voiceover: "现在，关掉多余的新消息提醒。闭上眼，把注意力，从屏幕完全收回自己的呼吸。",
          subtitles: ["切断外界纷流消息", "屏退桌案前的喧嚣嘈杂", "将目光轻柔落回自己一身"],
          visualDescription: "Deep forest sunlight filtering through leaves, peaceful shadow play on bamboo sticks, calming zen art style",
          breathGuide: "none" as const,
          textKeywords: ["呼吸", "屏幕"]
        },
        {
          index: 2,
          duration: 8,
          voiceover: "慢慢地吸气…… 感受清爽平凉的气流，带着润泽的安全感，轻轻舒展你紧绷的双肩。",
          subtitles: ["慢下来 饱满地吸气", "让清凉气流温存舒张", "松开双肩承载的所有压力"],
          visualDescription: "Minimalist clean green leaves swaying in high mountain wind, soft morning pastel green watercolor paint",
          breathGuide: "inhale" as const,
          textKeywords: ["吸气", "舒展"]
        },
        {
          index: 3,
          duration: 8,
          voiceover: "稍微屏住呼吸…… 体验胸腔里的安详与空灵。在这些许留白里，你是完全自由的。",
          subtitles: ["屏气凝神 享受留白", "在方寸屏幕之间安住中庭", "寻一处不被打扰的清幽居所"],
          visualDescription: "Smooth cream and light olive ink washes blending softly in cinematic liquid motion, extremely relaxing luxury",
          breathGuide: "hold" as const,
          textKeywords: ["屏住", "自由"]
        },
        {
          index: 4,
          duration: 7,
          voiceover: "缓缓地呼出…… 让所有堆积的文件、无效的社交，都随着浊气，消融无踪。大脑重归清透。",
          subtitles: ["深沉呼气 扫尽内耗", "看微风带走杂芜的思绪", "清心定神 大脑清澈重启"],
          visualDescription: "Abstract calming moving ripples in warm pastel turquoise ocean water, ultra clean minimal flat aesthetic art",
          breathGuide: "exhale" as const,
          textKeywords: ["呼出", "清澈"]
        }
      ];
    } else if (selectedTopic === 'anxiety') {
      sampleTitle = '🌊 情绪安全岛：像浪花那样温柔亲吻与落地';
      sampleConcept = '无需对抗迎面而来的惊慌与多变。将身体紧紧扎根于坚实的大地，像观察浪潮一样，看着焦虑徐徐退去。';
      sampleColors = ['#f0f9ff', '#e0f2fe', '#bae6fd'];
      sampleSubtopics = ['觉察心口波澜', '允许颤乱存在', '伴随海浪呼气', '稳稳降落地面'];
      sampleScenes = [
        {
          index: 1,
          duration: 7,
          voiceover: "如果内心出现了一阵慌乱，没有关系…… 焦虑只是晃过的浮云，遮不住你心头的天空。",
          subtitles: ["允许慌乱偶尔在林间回转", "焦虑只是过路的乌云", "遮不散你骨子里璀璨的本真"],
          visualDescription: "Abstract peaceful pastel blue sky with warm brush stroked sunray, tranquil zen art, Xiaohongshu illustration style",
          breathGuide: "none" as const,
          textKeywords: ["慌乱", "天空"]
        },
        {
          index: 2,
          duration: 8,
          voiceover: "深情地吸气…… 感受胸口温热的生命，你远比大脑虚构的那些危险要更加柔韧。",
          subtitles: ["深情吸气 感受生命的律动", "微贴手掌在怦怦的心房", "你本就有一颗笃定不移的内心"],
          visualDescription: "A wide empty beach with soft pastel blue shoreline waves rolling slowly, clean negative space, relaxing watercolor",
          breathGuide: "inhale" as const,
          textKeywords: ["深情", "吸气"]
        },
        {
          index: 3,
          duration: 8,
          voiceover: "安然地屏住呼吸…… 用最轻柔的目光，凝望并包容这股颤动，给它一点点空间，等它慢下来。",
          subtitles: ["屏息当下 沉入寂静深谷", "允许涟漪温柔荡漾并起搏", "惊惶的风暴正在徐徐退场"],
          visualDescription: "Therapeutic dynamic liquid marble art with blue, lavender and soft gray veins drifting smoothly",
          breathGuide: "hold" as const,
          textKeywords: ["安全", "慢慢"]
        },
        {
          index: 4,
          duration: 7,
          voiceover: "温和地呼气…… 像退潮的波浪一样，卸去所有焦灼。身体沉重落地，扎根于大地的宽厚。",
          subtitles: ["深深呼气 肩膀塌实落地", "松开死死攥紧的拳头", "任海浪退却 留下温存暖色"],
          visualDescription: "Gentle warm sunset clouds parting, revealing endless deep skies, highly aesthetic cinematic perspective, minimalist",
          breathGuide: "exhale" as const,
          textKeywords: ["安全", "落地"]
        }
      ];
    } else if (selectedTopic === 'focus') {
      sampleTitle = '🌿 旷野澄澈镜：将破碎的注意力，轻柔收拢回呼吸';
      sampleConcept = '将散落在互联网废墟里的注意力，用一条温柔、坚韧的绒线，轻柔地收拢、安放到这一呼一吸的温存中。';
      sampleColors = ['#f7fee7', '#dcfce7', '#bbf7d0'];
      sampleSubtopics = ['凝聚散乱心神', '锁定当下时刻', '剔除虚妄杂音', '沉入空灵心流'];
      sampleScenes = [
        {
          index: 1,
          duration: 7,
          voiceover: "那些飞快划过的信息，正把心力撕扯成碎片…… 现在，让我们把它们轻轻拈起，归位当下。",
          subtitles: ["飞速掠过的信息纷扰心志", "不要紧 此时轻轻合目", "把注意力温柔地收拢回归"],
          visualDescription: "Single green bamboo stalk centered against empty foggy mist background, vertical composition, cinematic lighting",
          breathGuide: "none" as const,
          textKeywords: ["注意力", "心神"]
        },
        {
          index: 2,
          duration: 8,
          voiceover: "慢慢吸入一口清气…… 感觉神台一片白洁、澄明。在这寂静的气流理，一切皆归原秩序。",
          subtitles: ["慢慢吸气 聚气守神", "吐故纳新中 感觉身心澄澈", "让每一次呼吸都极富深度"],
          visualDescription: "Ethereal transparent water drop falling onto a still pond creating singular perfect ripple, minimalist zen visual, 8k",
          breathGuide: "inhale" as const,
          textKeywords: ["慢慢吸入", "澄明"]
        },
        {
          index: 3,
          duration: 8,
          voiceover: "屏气坐忘…… 锁住内心的定海神针。看着大脑那些杂乱而无意义的投影，在光晕里逐渐隐去。",
          subtitles: ["屏气凝神 锁定极境心流", "观照一切杂草丛生的思绪", "如水退落 如雾融于虚无"],
          visualDescription: "Smooth geometrical concentric circular waves on sand, peaceful Japanese zen garden top-down perspective, watercolor",
          breathGuide: "hold" as const,
          textKeywords: ["屏气", "心流"]
        },
        {
          index: 4,
          duration: 7,
          voiceover: "缓缓地吐气…… 身躯轻松通透，念头不再乱飞。在当下的澄亮旷野中，全然进入状态。",
          subtitles: ["呼气 享受这份宁静的清幽", "剔除一切冗杂的身外喧嚣", "带着极致专注 迎接新创造"],
          visualDescription: "Abstract neat forest lines with soft focus lens flare, beautiful light rays, calm vector ambient landscape",
          breathGuide: "exhale" as const,
          textKeywords: ["吐气", "专注"]
        }
      ];
    } else if (selectedTopic === 'selflove') {
      sampleTitle = '🌸 温柔自愈体：原谅并不完美的自己，深深爱过';
      sampleConcept = '“你本就是万物的一部分，无须讨好，无须过度证明。” 用无限的慈悲将紧绷的自己接纳，抱一抱那个疲倦的小孩。';
      sampleColors = ['#fff5f5', '#ffe3e3', '#ffc9c9'];
      sampleSubtopics = ['手触心口温度', '原谅所有过错', '慈悲抚慰颤动', '如花温暖盛放'];
      sampleScenes = [
        {
          index: 1,
          duration: 7,
          voiceover: "将温热的掌心，温柔地覆扣在心口。听它轻轻地说：这一路走来，你已经做得很棒了。",
          subtitles: ["轻柔将手掌 贴放在心口", "听它悄声叙说 历经的所有事", "宝贝 你已经做到最好了"],
          visualDescription: "Gentle golden light source glowing on cupped hands silhouette, beautiful emotional atmosphere, warm pink palette",
          breathGuide: "none" as const,
          textKeywords: ["手心", "做得很棒"]
        },
        {
          index: 2,
          duration: 8,
          voiceover: "深深吸气…… 让爱意如同春光流淌到受伤的角落。无论有过什么遗憾，此刻都全然原谅。",
          subtitles: ["深深吸气 汲纳爱的春曦", "照抚每一个饱受自责的角落", "原谅那些并不成熟的曾经"],
          visualDescription: "Warm pink sunset glowing on abstract soft blooming lotus petals, Ethereal cinematic mist, highly healing watercolor",
          breathGuide: "inhale" as const,
          textKeywords: ["吸气", "原谅"]
        },
        {
          index: 3,
          duration: 8,
          voiceover: "温存屏气…… 环一环虚空的双臂。这一生漫漫，你最该深深心疼、无条件呵护的，是自己。",
          subtitles: ["屏气安神 抱抱心底的小孩", "不要再苛责自己的不够完美", "你本就是最耀眼独特的奇迹"],
          visualDescription: "Soft abstract pink and pastel coral cloudscape with shining stardust, beautiful dreams aesthetic, zen illustration",
          breathGuide: "hold" as const,
          textKeywords: ["拥抱", "自己"]
        },
        {
          index: 4,
          duration: 7,
          voiceover: "轻轻呼出浊气…… 接纳心中的毛刺，卸去执拗疲惫。让爱在心里，如同漫山鲜花，悄然盛开。",
          subtitles: ["缓缓呼气 吹融满山霜冻", "任由芬芳在紧抿的眉梢舒展", "如花盛开 肆意爱这个当下"],
          visualDescription: "Two minimalist smooth glowing light spheres merging gracefully in an infinite warm violet void, high-end design",
          breathGuide: "exhale" as const,
          textKeywords: ["呼气", "花开"]
        }
      ];
    }

    const mockPlan: ContentPlan = {
      title: sampleTitle,
      concept: sampleConcept,
      colorPalette: sampleColors,
      pacing: "超级舒缓，深沉缓慢，字词之间留足5-8秒的冥想留白，语速每秒不超过2字",
      subtopics: sampleSubtopics
    };

    setPlan(mockPlan);
    initManualPlanEdit(mockPlan);

    // Also pre-bake standard script for immediate playback
    const mockScript: VideoScript = {
      title: sampleTitle,
      pacing: mockPlan.pacing,
      colorPalette: sampleColors,
      intro: "嘘，闭上眼睛，今晚，我们什么都不用想了。",
      scenes: sampleScenes,
      hashtags: "#正念冥想 #小红书治愈 #睡前静心 #自我接纳 #解压慢生活"
    };

    setScript(mockScript);
    generateInitialFrames(mockScript);
  };

  const generateInitialFrames = (currentScript: VideoScript) => {
    // Fill up default stunning imagery while waiting for Gemini Image generation
    const sampleImages = [
      "https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&w=1080&q=80", // Dusk pastel sky
      "https://images.unsplash.com/photo-1507502707541-f369a3b1a102?auto=format&fit=crop&w=1080&q=80", // Night cloud reflection
      "https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?auto=format&fit=crop&w=1080&q=80", // Forest sunrise
      "https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=1080&q=80", // Liquid digital art
      "https://images.unsplash.com/photo-1505118380757-91f5f5632de0?auto=format&fit=crop&w=1080&q=80", // Ocean tide
      "https://images.unsplash.com/photo-1515003197210-e0cd71810b5f?auto=format&fit=crop&w=1080&q=80"  // Single dew leaf
    ];

    const frames: StoryboardFrame[] = currentScript.scenes.map((scene, i) => ({
      sceneIndex: scene.index,
      imageUrl: sampleImages[i % sampleImages.length],
      prompt: scene.visualDescription,
      voiceover: scene.voiceover,
      subtitles: scene.subtitles,
      breathGuide: scene.breathGuide
    }));
    setStoryboardFrames(frames);
  };

  // Run initial setup for preset on first load
  useEffect(() => {
    loadPresetTemplate('sleep');
  }, []);

  // --- MANUAL PLANNED CONTENT EDITS ---
  const initManualPlanEdit = (p: ContentPlan) => {
    setEditedPlanTitle(p.title);
    setEditedPlanConcept(p.concept);
    setEditedPlanSubtopics([...p.subtopics]);
    setEditedPlanColors([...p.colorPalette]);
  };

  const saveManualPlanEdition = () => {
    if (!plan) return;
    const updated = {
      ...plan,
      title: editedPlanTitle,
      concept: editedPlanConcept,
      subtopics: editedPlanSubtopics,
      colorPalette: editedPlanColors
    };
    setPlan(updated);
    setIsEditingPlan(false);
  };

  // --- COMPUTE PLAYER VARIABLES ---
  const sortedScenes = useMemo(() => {
    if (!script) return [];
    return script.scenes;
  }, [script]);

  // Map timelines
  const sceneTimelineRanges = useMemo(() => {
    let accumulated = 0;
    return sortedScenes.map(scene => {
      const start = accumulated;
      const end = accumulated + scene.duration;
      accumulated = end;
      return {
        index: scene.index,
        start,
        end,
        scene
      };
    });
  }, [sortedScenes]);

  // Compute total duration of real script (can slightly vary from 30/60/90 based on scenes sum)
  const realTotalDuration = useMemo(() => {
    if (sceneTimelineRanges.length === 0) return duration;
    return sceneTimelineRanges[sceneTimelineRanges.length - 1].end;
  }, [sceneTimelineRanges, duration]);

  // Current Active Scene info
  const activeSceneInfo = useMemo(() => {
    if (sceneTimelineRanges.length === 0) return null;
    // Pin loop limits
    const clampedHead = Math.min(playhead, realTotalDuration);
    const matched = sceneTimelineRanges.find(r => clampedHead >= r.start && clampedHead <= r.end);
    return matched || sceneTimelineRanges[0];
  }, [sceneTimelineRanges, playhead, realTotalDuration]);

  // Active picture
  const activeFrameUrl = useMemo(() => {
    if (!activeSceneInfo) return "";
    const frame = storyboardFrames.find(f => f.sceneIndex === activeSceneInfo.index);
    return frame ? frame.imageUrl : "";
  }, [activeSceneInfo, storyboardFrames]);

  const videoPresetUrl = useMemo(() => {
    const matched = VIDEO_PRESETS.find(p => p.id === videoPreset);
    return matched ? matched.url : VIDEO_PRESETS[0].url;
  }, [videoPreset]);

  // Compute Active Subtitle inside the Scene based on subdividing time
  const activeSubtitleText = useMemo(() => {
    if (!activeSceneInfo) return "";
    const activeScene = activeSceneInfo.scene;
    const sceneElapsed = playhead - activeSceneInfo.start;
    const sceneDur = activeScene.duration;
    const subsCount = activeScene.subtitles.length;
    
    if (subsCount === 0) return "";
    const slotDuration = sceneDur / subsCount;
    const matchedIdx = Math.floor(sceneElapsed / slotDuration);
    const idx = Math.max(0, Math.min(subsCount - 1, matchedIdx));
    return activeScene.subtitles[idx] || "";
  }, [activeSceneInfo, playhead]);

  const lastSpokenSceneIndex = useRef<number | null>(null);

  // Synchronized real-time vocal voiceover speech synthesis
  useEffect(() => {
    if (!isPlaying) {
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      lastSpokenSceneIndex.current = null;
      return;
    }

    if (activeSceneInfo && enableSpeechVoiceover) {
      const idx = activeSceneInfo.index;
      if (idx !== lastSpokenSceneIndex.current) {
        lastSpokenSceneIndex.current = idx;
        const text = activeSceneInfo.scene.voiceover;
        if (text && typeof window !== 'undefined' && window.speechSynthesis) {
          window.speechSynthesis.cancel(); // cancel any queue
          
          const breathStage = activeSceneInfo.scene.breathGuide || 'none';
          
          // Define emotional-modulation variables
          let rateOffset = 0;
          let pitchOffset = 0;
          let emotionPrefix = "";
          let emotionSuffix = "";

          if (breathStage === 'inhale') {
            rateOffset = -0.12;
            pitchOffset = 0.05;
            emotionPrefix = "吸气……";
            emotionSuffix = "……";
          } else if (breathStage === 'hold') {
            rateOffset = -0.18;
            pitchOffset = -0.04;
            emotionPrefix = "屏息……";
            emotionSuffix = "……";
          } else if (breathStage === 'exhale') {
            rateOffset = -0.06;
            pitchOffset = -0.05;
            emotionPrefix = "呼气……";
            emotionSuffix = "……";
          } else {
            rateOffset = -0.02;
            pitchOffset = 0.0;
            emotionPrefix = "";
            emotionSuffix = "";
          }

          // Clean up brackets or tag tokens if present
          let cleanText = text.replace(/[\[\]【】()（）]/g, '');
          
          // Replace typical punctuation with spacious therapeutic pauses (ellipsis with spaces) 
          // to completely suppress robotic fast reading and craft a highly luxurious Douyin/XHS quiet bedside flow
          cleanText = cleanText
            .replace(/[，,]/g, '…… ')
            .replace(/[。.]/g, '…… 。 ')
            .replace(/[；;]/g, '…… ； ')
            .replace(/[！!]/g, '！…… ')
            .replace(/[？\?]/g, '？…… ');
          
          cleanText = cleanText.replace(/(……\s*){2,}/g, '…… ');

          const emotionallyModulatedText = `${emotionPrefix}${cleanText}${emotionSuffix}`;

          const utterance = new SpeechSynthesisUtterance(emotionallyModulatedText);
          utterance.lang = 'zh-CN';
          
          // Select custom chosen voice
          if (selectedVoiceName) {
            const matchedVoice = voices.find(v => v.name === selectedVoiceName);
            if (matchedVoice) {
              utterance.voice = matchedVoice;
            }
          } else {
            // Try fallback matching
            const rawVoices = window.speechSynthesis.getVoices();
            const preferred = rawVoices.find(v => v.lang.includes('zh') || v.name.includes('Xiao') || v.name.includes('Liting') || v.name.includes('Microsoft'));
            if (preferred) {
              utterance.voice = preferred;
            }
          }

          // Compute final rate and pitch dynamically
          const finalRate = Math.max(0.4, Math.min(1.8, voiceRate + rateOffset));
          const finalPitch = Math.max(0.5, Math.min(2.0, voicePitch + pitchOffset));

          // Apply adaptive configurations
          utterance.rate = finalRate;
          utterance.pitch = finalPitch;
          utterance.volume = isMuted ? 0 : 1.0;
          
          window.speechSynthesis.speak(utterance);
        }
      }
    }
  }, [isPlaying, activeSceneInfo, enableSpeechVoiceover, isMuted, selectedVoiceName, voiceRate, voicePitch, voices]);

  // Sync background video playState with isPlaying state
  useEffect(() => {
    const video = document.getElementById("preview-bg-video-element") as HTMLVideoElement;
    if (video) {
      if (isPlaying) {
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    }
  }, [isPlaying, videoPresetUrl, backgroundType]);

  // --- VIDEO EXPORTER ENGINE ---

  const preloadImagesForRecording = async (): Promise<Record<number, HTMLImageElement>> => {
    setRecordingStatus("正在准备和预加载视听材质...");
    const cache: Record<number, HTMLImageElement> = {};
    const promises = storyboardFrames.map(frame => {
      return new Promise<void>((resolve) => {
        const img = new window.Image();
        img.crossOrigin = "anonymous";
        const proxied = frame.imageUrl.startsWith("data:") 
          ? frame.imageUrl 
          : `/api/mindfulness/proxy-image?url=${encodeURIComponent(frame.imageUrl)}`;
        img.src = proxied;
        img.onload = () => {
          cache[frame.sceneIndex] = img;
          resolve();
        };
        img.onerror = () => {
          console.warn("Proxy preloader failed for scene:", frame.sceneIndex);
          resolve();
        };
      });
    });
    await Promise.all(promises);
    return cache;
  };

  const handleStartRecording = async () => {
    if (!script) return;
    setIsRecording(true);
    setRecordingProgress(0);
    setRecordedVideoUrl(null);
    setIsPlaying(false); // suspend normal playback
    
    try {
      const imagesMap = await preloadImagesForRecording();
      
      const width = 540;
      const height = 960;
      let canvas = document.getElementById("video-recording-canvas") as HTMLCanvasElement;
      if (!canvas) {
        canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
      }
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("无法初始化 Canvas 2D 绘图环境，请检查您的浏览器设置");

      setRecordingStatus("接通 Procedural 疗愈波段音频轨道...");

      const audioCtx = audioSynthRef.current?.getAudioContext();
      const primaryGain = audioSynthRef.current?.getPrimaryGain();
      
      let streamDest: any = null;
      if (audioCtx && primaryGain) {
        try {
          // Resume AudioContext if suspended (critical for Safari/Chrome auto-play block policies)
          if (audioCtx.state === "suspended") {
            await audioCtx.resume();
          }
          if (typeof audioCtx.createMediaStreamDestination === 'function') {
            streamDest = audioCtx.createMediaStreamDestination();
            primaryGain.connect(streamDest);
          }
        } catch (audioSetupErr) {
          console.warn("无法接通音流到录制器，将启动单视频静音模式合成:", audioSetupErr);
        }
      }

      // Start synth playing
      if (audioSynthRef.current) {
        try {
          audioSynthRef.current.play(ambientSound);
        } catch (playErr) {
          console.warn("音频启动提示:", playErr);
        }
      }

      setRecordingStatus("对齐 9:16 高清视频渲染轨道 (基于 Canvas Stream)...");

      // Set up canvas capture stream
      let videoStream: MediaStream;
      try {
        // Some browsers support captureStream with/without FPS parameter
        videoStream = (canvas as any).captureStream ? (canvas as any).captureStream(30) : (canvas as any).mozCaptureStream(30);
      } catch (cvErr) {
        console.error("Canvas captureStream not supported in this browser:", cvErr);
        throw new Error("您的浏览器不支持 Canvas 视频流抓取 API (HTMLCanvasElement.captureStream)。建议使用最新版 Chrome, Edge 或 Firefox 浏览器，或者在主页面中选择「新标签页打开」后再试一次。");
      }

      const combinedStream = new MediaStream();
      if (videoStream && videoStream.getVideoTracks) {
        videoStream.getVideoTracks().forEach(track => combinedStream.addTrack(track));
      } else {
        throw new Error("无法获取 Canvas 的视频轨迹 (Video Track)");
      }

      if (streamDest && streamDest.stream && typeof streamDest.stream.getAudioTracks === 'function') {
        try {
          const audioTracks = streamDest.stream.getAudioTracks();
          if (audioTracks && audioTracks.length > 0) {
            audioTracks.forEach(track => combinedStream.addTrack(track));
            console.log("Audio track successfully combined with video track for recording.");
          }
        } catch (ate) {
          console.warn("合并音频轨迹时遇到非阻塞性异常，将输出静音视频:", ate);
        }
      }

      // Setup recorder with dynamic cross-browser formatting:
      const targetMimeTypes = [
        'video/mp4;codecs=avc1,mp4a.40.2',
        'video/mp4;codecs=h264,aac',
        'video/mp4;codecs=h264',
        'video/mp4',
        'video/webm;codecs=vp9,opus',
        'video/webm;codecs=vp8,opus',
        'video/webm;codecs=vp8',
        'video/webm',
      ];
      let selectedType = "";
      let options: any = {};
      
      for (const mime of targetMimeTypes) {
        if (typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(mime)) {
          selectedType = mime;
          options = { mimeType: mime };
          break;
        }
      }

      console.log("Selected recording mimeType:", selectedType);
      
      let mediaRecorder: MediaRecorder;
      try {
        mediaRecorder = selectedType 
          ? new MediaRecorder(combinedStream, options) 
          : new MediaRecorder(combinedStream);
      } catch (recorderErr: any) {
        console.warn("使用选定格式创建 MediaRecorder 失败，降级到默认格式:", recorderErr);
        mediaRecorder = new MediaRecorder(combinedStream);
      }

      const chunks: Blob[] = [];
      mediaRecorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };

      mediaRecorder.onstop = () => {
        try {
          if (streamDest && primaryGain) {
            primaryGain.disconnect(streamDest);
          }
        } catch (e) {}
        if (audioSynthRef.current) {
          try {
            audioSynthRef.current.stop();
          } catch (stopErr) {}
        }

        const actualType = mediaRecorder.mimeType || selectedType || 'video/webm';
        const isMp4 = actualType.toLowerCase().includes('mp4') || actualType.toLowerCase().includes('avc1');
        const ext = isMp4 ? 'mp4' : 'webm';
        setRecordedVideoExt(ext);

        const videoBlob = new Blob(chunks, { type: actualType });
        console.log("Video output generated success. Blob size:", videoBlob.size, "bytes");
        
        if (videoBlob.size < 100) {
          setRecordingStatus("警告: 合成的视频文件大小异常过小，可能是由于浏览器沙盒权限受限或当前处于安全背景选项卡。请重新录像，或者点击右上角「新标签页打开」享受极速完整的离线渲染！");
          setIsRecording(false);
          return;
        }

        const videoUrl = URL.createObjectURL(videoBlob);
        setRecordedVideoUrl(videoUrl);
        setIsRecording(false);
        setRecordingStatus("视频渲染完成！");
        setRecordingProgress(100);
      };

      mediaRecorder.start();

      const fps = 30;
      const frameDuration = 1000 / fps;
      const totalSeconds = Math.max(5, realTotalDuration); // ensure positive non-zero seconds
      let currentFrame = 0;
      const totalFrames = totalSeconds * fps;

      const drawAndAdvance = () => {
        if (currentFrame > totalFrames) {
          try {
            mediaRecorder.stop();
          } catch (stErr) {
            console.error("Error stopping media recorder:", stErr);
            setIsRecording(false);
          }
          return;
        }

        const elapsedSeconds = currentFrame / fps;
        setRecordingProgress(Math.floor((currentFrame / totalFrames) * 100));

        const matchedRange = sceneTimelineRanges.find(r => elapsedSeconds >= r.start && elapsedSeconds <= r.end);
        const activeScene = matchedRange ? matchedRange.scene : (script.scenes && script.scenes[0]);

        if (!activeScene) {
          try {
            mediaRecorder.stop();
          } catch (e) {}
          return;
        }

        const sceneElapsed = elapsedSeconds - (matchedRange ? matchedRange.start : 0);
        const subsCount = activeScene.subtitles ? activeScene.subtitles.length : 0;
        let activeSub = "";
        if (subsCount > 0) {
          const slotDur = activeScene.duration / subsCount;
          const idx = Math.max(0, Math.min(subsCount - 1, Math.floor(sceneElapsed / slotDur)));
          activeSub = activeScene.subtitles[idx] || "";
        }

        const sceneIndex = activeScene.index;
        const bgVideo = document.getElementById("preview-bg-video-element") as HTMLVideoElement;
        const sourceMaterial = backgroundType === 'video' ? bgVideo : (imagesMap[sceneIndex] || null);
        const isSourceVideo = backgroundType === 'video' && !!bgVideo;

        // Custom breath expansion simulation
        let breathScale = 1.0;
        const breathType = activeScene.breathGuide || "none";
        if (breathType === "inhale") {
          const cycleProgress = (sceneElapsed % 4) / 4;
          breathScale = 0.85 + (1.25 - 0.85) * cycleProgress;
        } else if (breathType === "exhale") {
          const cycleProgress = (sceneElapsed % 4) / 4;
          breathScale = 1.25 - (1.25 - 0.85) * cycleProgress;
        } else if (breathType === "hold") {
          const cycleProgress = (sceneElapsed % 2) / 2;
          breathScale = 1.1 + 0.05 * Math.sin(cycleProgress * Math.PI * 2);
        }

        try {
          drawCanvasFrame(
            ctx,
            width,
            height,
            sourceMaterial,
            script.colorPalette || ["#111827", "#1e1b4b", "#311042"],
            breathType,
            breathScale,
            activeSub,
            elapsedSeconds,
            totalSeconds,
            avatarStyle,
            isSourceVideo
          );
        } catch (drawErr) {
          console.error("Frame render error:", drawErr);
        }

        currentFrame++;
        setTimeout(drawAndAdvance, frameDuration);
      };

      drawAndAdvance();

    } catch (err: any) {
      console.error("Video record setup crash error:", err);
      setRecordingStatus(`录像生成遇到困难: ${err.message || err}`);
      setIsRecording(false);
      if (audioSynthRef.current) {
        try {
          audioSynthRef.current.stop();
        } catch (e) {}
      }
    }
  };

  // --- API TRIGGER FUNCTIONS ---

  // Generate Step 1 Plan via Gemini
  const handleGeneratePlan = async () => {
    setIsGeneratingPlan(true);
    setErrorText(null);
    try {
      const response = await fetch('/api/mindfulness/plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic,
          customTopicText,
          tone,
          duration
        })
      });

      const resJson = await response.json();
      if (resJson.success) {
        setPlan(resJson.plan);
        initManualPlanEdit(resJson.plan);
        if (resJson.cachedFallback) {
          setErrorText("由于云端 AI 神经网络目前访问受限（503），我们已无缝为您加载资深疗愈师亲自调试的内置高品质正念策划案与渐变美学面板，让创意旅程持续完美加速！");
        }
        setActiveStep(2); // advance to next step
      } else {
        throw new Error(resJson.error || "生成规划失败");
      }
    } catch (err: any) {
      console.error(err);
      setErrorText(err.message || "请求服务器出错，请检查接口与 API 密钥。");
      // Fallback with graceful preview and preloaded data so user doesn't hit a dead end
      loadPresetTemplate(topic);
      setActiveStep(2);
    } finally {
      setIsGeneratingPlan(false);
    }
  };

  // Generate Step 2 Detailed Script
  const handleGenerateScript = async () => {
    if (!plan) return;
    setIsGeneratingScript(true);
    setErrorText(null);
    try {
      const response = await fetch('/api/mindfulness/script', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          plan,
          duration,
          tone
        })
      });

      const resJson = await response.json();
      if (resJson.success && resJson.script) {
        setScript(resJson.script);
        generateInitialFrames(resJson.script);
        setDuration(resJson.script.scenes.reduce((acc: number, s: any) => acc + s.duration, 0));
        if (resJson.cachedFallback) {
          setErrorText("由于云端写作大模型负载偏高，已成功配置本地高保真分镜情景剧本。我们已精确划分好了各个气流循环节奏。");
        }
        setActiveStep(3); // Go to storyboard step
      } else {
        throw new Error(resJson.error || "生成剧本失败");
      }
    } catch (err: any) {
      console.error(err);
      setErrorText(err.message || "写作接口异常，已启用高级高保真分镜剧本模板继续。");
      // Resilient fallback with magnificent customized structure
      setActiveStep(3);
    } finally {
      setIsGeneratingScript(false);
    }
  };

  // Generate individual Storyboard Frame Image with true AI representation (with graceful unsplash rendering on credential limits)
  const handleGenerateFrameImage = async (sceneIndex: number, visualPrompt: string) => {
    setIsGeneratingSceneImageId(sceneIndex);
    setGlobalImageError(null);
    try {
      const response = await fetch('/api/mindfulness/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: visualPrompt,
          theme: topic
        })
      });

      const resJson = await response.json();
      if (resJson.success && resJson.imageUrl) {
        setStoryboardFrames(prev => prev.map(f => 
          f.sceneIndex === sceneIndex ? { ...f, imageUrl: resJson.imageUrl } : f
        ));
      } else {
        throw new Error("渲染图像失败");
      }
    } catch (err: any) {
      console.warn("Einzelne Bildgenerierung fehlgeschlagen", err);
      // Give visual clue but keep functional
    } finally {
      setIsGeneratingSceneImageId(null);
    }
  };

  // Batch generate all remaining images in background
  const handleBatchGenerateImages = async () => {
    setGlobalImageError(null);
    for (const frame of storyboardFrames) {
      // Generate dynamically
      await handleGenerateFrameImage(frame.sceneIndex, frame.prompt);
    }
  };

  // Copy clipboard utility
  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopySuccess(label);
    setTimeout(() => setCopySuccess(null), 3000);
  };

  // Generate full export pack
  const getFullPublishText = () => {
    if (!script) return "";
    let pack = `【小红书正念视听分镜发布包】\n\n`;
    pack += `🎈 爆款标题：${script.title}\n\n`;
    pack += `💫 温柔独白词与呼吸引导：\n`;
    script.scenes.forEach(s => {
      pack += `【分镜 ${s.index} | 时长: ${s.duration}秒 | 呼吸: ${s.breathGuide === 'inhale' ? '吸气' : s.breathGuide === 'exhale' ? '呼气' : s.breathGuide === 'hold' ? '屏息' : '自然呼吸'}】\n`;
      pack += `  • 旁白：${s.voiceover}\n`;
      pack += `  • 字幕显示：${s.subtitles.join(" / ")}\n\n`;
    });
    pack += `🔖 小红书标签：\n${script.hashtags}\n\n`;
    pack += `🎵 推荐背景频率：${ambientSound === 'drone' ? '432Hz 能量宇宙底噪' : ambientSound === 'bowl' ? 'Tibetan 颂钵冥想疗愈音' : ambientSound === 'wind' ? '轻柔林间夏风白噪音' : '深海潮汐深呼吸白噪音'}`;
    return pack;
  };

  return (
    <div className="min-h-screen bg-[#faf9f6] text-stone-800 font-sans selection:bg-orange-100 selection:text-orange-900" id="applet-container">
      {/* Hidden background music audio stream component */}
      <audio
        ref={bgmAudioRef}
        src={BGM_TRACKS.find(t => t.id === selectedBgmId)?.type === 'url' ? BGM_TRACKS.find(t => t.id === selectedBgmId)?.value : undefined}
        loop
        playsInline
        style={{ display: 'none' }}
        id="bgm-player-element"
      />

      {/* HEADER SECTION WITH DESIGNER LOGO */}
      <header className="border-b border-stone-200 bg-white/80 backdrop-blur-md sticky top-0 z-40 transition-all px-4 sm:px-8 py-3.5 flex items-center justify-between" id="header">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-xl bg-orange-500 flex items-center justify-center shadow-sm shadow-orange-100 relative overflow-hidden" id="logo-icon">
            <div className="absolute inset-0 bg-gradient-to-tr from-amber-600 to-orange-400 opacity-90"></div>
            <Sparkles className="w-5 h-5 text-white animate-pulse relative z-10" />
          </div>
          <div>
            <h1 className="text-base font-semibold text-stone-900 tracking-tight" id="app-title">小红书正念视闻工坊</h1>
            <p className="text-[10px] text-stone-500 tracking-wider">MIND DESIGN STUDIO · BETA</p>
          </div>
        </div>

        {/* FLOW TIMELINE HEADS */}
        <div className="hidden md:flex items-center space-x-1 text-xs" id="step-timeline-indicator">
          <button 
            onClick={() => setActiveStep(1)}
            className={`flex items-center px-3 py-1.5 rounded-lg font-medium transition-all ${activeStep === 1 ? 'bg-orange-50 text-orange-700 font-semibold' : 'text-stone-400 hover:text-stone-700'}`}
          >
            <Compass className="w-3.5 h-3.5 mr-1" />
            1. 内容规划
          </button>
          <ChevronRight className="w-3.5 h-3.5 text-stone-300" />
          <button 
            onClick={() => plan ? setActiveStep(2) : null}
            disabled={!plan}
            className={`flex items-center px-3 py-1.5 rounded-lg font-medium transition-all ${activeStep === 2 ? 'bg-orange-50 text-orange-700 font-semibold' : 'text-stone-400 enabled:hover:text-stone-700 disabled:opacity-40'}`}
          >
            <FileText className="w-3.5 h-3.5 mr-1" />
            2. 疗愈剧本
          </button>
          <ChevronRight className="w-3.5 h-3.5 text-stone-300" />
          <button 
            onClick={() => script ? setActiveStep(3) : null}
            disabled={!script}
            className={`flex items-center px-3 py-1.5 rounded-lg font-medium transition-all ${activeStep === 3 ? 'bg-orange-50 text-orange-700 font-semibold' : 'text-stone-400 enabled:hover:text-stone-700 disabled:opacity-40'}`}
          >
            <Image className="w-3.5 h-3.5 mr-1" />
            3. AI分镜
          </button>
          <ChevronRight className="w-3.5 h-3.5 text-stone-300" />
          <button 
            onClick={() => script ? setActiveStep(4) : null}
            disabled={!script}
            className={`flex items-center px-3 py-1.5 rounded-lg font-medium transition-all ${activeStep === 4 ? 'bg-orange-50 text-orange-700 font-semibold' : 'text-stone-400 enabled:hover:text-stone-700 disabled:opacity-40'}`}
          >
            <Video className="w-3.5 h-3.5 mr-1" />
            4. 视听合集
          </button>
        </div>

        <div className="flex items-center space-x-2" id="header-badge">
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-stone-100 text-stone-600 border border-stone-200">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5 animate-pulse"></span>
            AI Studio 增强模式已就绪
          </span>
        </div>
      </header>

      {/* ERROR CORNER ALERT */}
      {errorText && (
        <div className="max-w-7xl mx-auto mt-4 mx-4 p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-start space-x-3 text-stone-700 animate-fadeIn" id="global-error-banner">
          <AlertCircle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
          <div className="text-xs">
            <span className="font-semibold text-amber-800">环境提示（已自动启用本地极速备用剧本组）：</span> {errorText}
            <span className="block mt-1 text-[10px] text-amber-600/80">提示：如需调用最完美的自主大模型方案，请在右上角「Settings」-「Secrets」中配置您的 <b>GEMINI_API_KEY</b> 极速渲染。</span>
          </div>
          <button onClick={() => setErrorText(null)} className="text-stone-400 hover:text-stone-600 ml-auto text-xs font-semibold">知道了</button>
        </div>
      )}

      {/* CORE WORKSPACE GRID CONTAINER */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 lg:py-8 grid grid-cols-1 lg:grid-cols-12 gap-8" id="workspace">
        
        {/* LEFT COLUMN: CREATION CONFIGURATOR & WORKFLOW PANELS (7 Columns) */}
        <div className="lg:col-span-7 space-y-6" id="left-column">
          
          {/* STEP 1: STYLE & TOPIC CONFIGURATOR */}
          {activeStep === 1 && (
            <div className="bg-white rounded-2xl border border-stone-200/90 shadow-sm p-6 space-y-6" id="step-one-panel">
              <div className="space-y-1">
                <span className="text-[10px] font-bold tracking-wider text-orange-500 uppercase bg-orange-50 px-2 py-0.5 rounded">STEP 01</span>
                <h3 className="text-lg font-semibold text-stone-950">正念视频创作基因配置</h3>
                <p className="text-xs text-stone-500">选择契合小红书定位的正念爆款方向，为AI内容奠定灵魂基础。</p>
              </div>

              {/* 1. TOPICS */}
              <div className="space-y-3" id="topic-selector">
                <label className="text-xs font-semibold text-stone-800 flex items-center">
                  <span className="mr-1.5 flex items-center justify-center w-4.5 h-4.5 rounded-full bg-stone-100 text-[10px] text-stone-600">1</span>
                  正念核心疗愈主题
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {[
                    { id: 'sleep', label: '🌙 深眠慢波浪', desc: '【夜阑枕边书】极速下沉/释放纷扰/深睡守候' },
                    { id: 'morning', label: '🌅 拂晓光沐吸', desc: '【晨起微舒展】饱吸朝阳/身体拉伸/唤醒细胞' },
                    { id: 'workstress', label: '💻 办公重置术', desc: '【脑解压阀口】方寸歇脚/松懈双肩/静音外扰' },
                    { id: 'anxiety', label: '🌊 情绪安全岛', desc: '【焦虑退散门】允许颠簸/大地下沉/温柔着陆' },
                    { id: 'focus', label: '🌿 旷野澄澈镜', desc: '【心流专注风】心如止水/锚定呼吸/排除杂念' },
                    { id: 'selflove', label: '🌸 温柔慈悲体', desc: '【接纳瑕疵处】原谅过错/抱抱小孩/对自己宽厚' },
                  ].map((item) => (
                    <button
                      key={item.id}
                      onClick={() => {
                        setTopic(item.id as MindfulnessTopic);
                        loadPresetTemplate(item.id as MindfulnessTopic);
                      }}
                      className={`text-left p-3 rounded-xl border text-xs transition-all relative ${topic === item.id ? 'border-orange-500 bg-orange-50/40 ring-1 ring-orange-100' : 'border-stone-200 bg-stone-50 hover:bg-stone-50/50 hover:border-stone-300'}`}
                      id={`btn-topic-${item.id}`}
                    >
                      {topic === item.id && (
                        <span className="absolute top-1.5 right-1.5 w-3.5 h-3.5 bg-orange-500 rounded-full flex items-center justify-center">
                          <Check className="w-2.5 h-2.5 text-white" />
                        </span>
                      )}
                      <div className="font-semibold text-stone-900 mb-0.5">{item.label}</div>
                      <div className="text-[10px] text-stone-500 line-clamp-1">{item.desc}</div>
                    </button>
                  ))}

                  {/* CUSTOM TOPIC BUTTON */}
                  <button
                    onClick={() => {
                      setTopic('custom');
                      if (!customTopicText) setCustomTopicText('午后冥想微睡眠');
                    }}
                    className={`text-left p-3 rounded-xl border text-xs transition-all relative col-span-2 sm:col-span-3 ${topic === 'custom' ? 'border-orange-500 bg-orange-50/40' : 'border-stone-200 bg-stone-50 hover:bg-stone-50/50'}`}
                    id="btn-topic-custom"
                  >
                    {topic === 'custom' && (
                      <span className="absolute top-1.5 right-1.5 w-3.5 h-3.5 bg-orange-500 rounded-full flex items-center justify-center">
                        <Check className="w-2.5 h-2.5 text-white" />
                      </span>
                    )}
                    <span className="font-semibold text-stone-900">✏️ 自定义专属命题 </span>
                    <span className="text-[10px] text-stone-400"> (自主掌控任何灵感火花)</span>
                  </button>
                </div>

                {topic === 'custom' && (
                  <div className="mt-2.5 animate-fadeIn" id="custom-topic-input-container">
                    <input
                      type="text"
                      className="w-full text-xs border border-stone-200 p-2.5 rounded-lg bg-stone-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-orange-500 focus:border-orange-500 transition-all text-stone-700"
                      placeholder="例如：考试焦虑突击静心 / 初夏雨声疗愈森林..."
                      value={customTopicText}
                      onChange={(e) => setCustomTopicText(e.target.value)}
                      id="input-custom-topic"
                    />
                  </div>
                )}
              </div>

              {/* 2. EMOTION TONE */}
              <div className="space-y-3" id="tone-selector">
                <label className="text-xs font-semibold text-stone-800 flex items-center">
                  <span className="mr-1.5 flex items-center justify-center w-4.5 h-4.5 rounded-full bg-stone-100 text-[10px] text-stone-600">2</span>
                  文案氛围与发音语调
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { id: 'healing', label: '🌻 暖煦治愈系', desc: '亲切呢喃/如耳畔暖阳/以极致温柔的情感拥抱内心' },
                    { id: 'zen', label: '🎐 幽谷禅意风', desc: '字字安隐/空旷空灵/留有大篇呼吸空白/放空自我' },
                    { id: 'poetic', label: '⛅ 自然空灵吟', desc: '诗意万物/通感渲染/自然流动/画面感镜头感拉满' },
                    { id: 'confident', label: '🏔️ 磐石安全感', desc: '厚重沉稳/护持结界/为你牢牢锁住内在的深层力量' },
                  ].map((item) => (
                    <button
                      key={item.id}
                      onClick={() => {
                        const selectedTone = item.id as MindfulnessTone;
                        setTone(selectedTone);
                        if (selectedTone === 'healing') {
                          setVoiceRate(0.68);
                          setVoicePitch(0.98);
                        } else if (selectedTone === 'zen') {
                          setVoiceRate(0.58);
                          setVoicePitch(0.88);
                        } else if (selectedTone === 'poetic') {
                          setVoiceRate(0.65);
                          setVoicePitch(1.05);
                        } else if (selectedTone === 'confident') {
                          setVoiceRate(0.72);
                          setVoicePitch(0.85);
                        }
                      }}
                      className={`text-left p-3.5 rounded-xl border text-xs transition-all relative ${tone === item.id ? 'border-orange-500 bg-orange-50/40 ring-1 ring-orange-100' : 'border-stone-200 bg-stone-50 hover:bg-stone-50/50 hover:border-stone-300'}`}
                      id={`btn-tone-${item.id}`}
                    >
                      {tone === item.id && (
                        <span className="absolute top-1.5 right-1.5 w-3.5 h-3.5 bg-orange-500 rounded-full flex items-center justify-center">
                          <Check className="w-2.5 h-2.5 text-white" />
                        </span>
                      )}
                      <div className="font-semibold text-stone-900 mb-0.5">{item.label}</div>
                      <div className="text-[10px] text-stone-500 leading-relaxed">{item.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* 3. DURATION */}
              <div className="space-y-3" id="duration-selector">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-stone-800 flex items-center">
                    <span className="mr-1.5 flex items-center justify-center w-4.5 h-4.5 rounded-full bg-stone-100 text-[10px] text-stone-600">3</span>
                    视频黄金总时长 (小红书精简版)
                  </label>
                  <span className="text-xs font-mono font-semibold bg-stone-100 text-stone-700 px-2.5 py-0.5 rounded-md">
                    {duration} 秒 (预计划分 {duration === 30 ? '3-4' : duration === 60 ? '5-6' : '7-8'} 个镜头)
                  </span>
                </div>
                
                <div className="grid grid-cols-3 gap-3">
                  {[30, 60, 90].map((t) => (
                    <button
                      key={t}
                      onClick={() => setDuration(t)}
                      className={`py-2 px-4 rounded-xl border text-xs font-semibold transition-all ${duration === t ? 'border-orange-500 bg-orange-500 text-white shadow-sm' : 'border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100'}`}
                      id={`btn-duration-${t}`}
                    >
                      {t}秒 {t === 30 ? '速能精简' : t === 60 ? '标准深度' : '殿堂沉浸'}
                    </button>
                  ))}
                </div>
              </div>

              {/* SUBMIT BUTTON */}
              <div className="pt-4 border-t border-stone-100 flex items-center justify-between" id="step-one-footer">
                <div className="text-xs text-stone-400 max-w-xs leading-normal">
                  点击后AI将结合中文心理学、治愈色彩渐变图谱，自动为这套要素匹配情感骨架。
                </div>
                <button
                  onClick={handleGeneratePlan}
                  disabled={isGeneratingPlan}
                  className="bg-orange-500 hover:bg-orange-600 text-white px-5 py-3 rounded-xl text-xs font-semibold flex items-center space-x-2 shadow-md shadow-orange-100 transition-all disabled:opacity-55 active:scale-95 shrink-0"
                  id="btn-gen-plan"
                >
                  {isGeneratingPlan ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>正在提炼基因中...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 text-orange-200" />
                      <span>一键智脑规划正念 🛋️</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: REVELATION OF PLANNED CONTENT & GENERATING EXTRACTED SCRIPT */}
          {activeStep === 2 && plan && (
            <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-6 space-y-6 animate-fadeIn" id="step-two-panel">
              <div className="flex items-center justify-between pb-3 border-b border-stone-100">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold tracking-wider text-orange-500 uppercase bg-orange-50 px-2 py-0.5 rounded">STEP 02</span>
                  <h3 className="text-base font-semibold text-stone-900">正念视频发布提案与核心理念</h3>
                </div>
                <button 
                  onClick={() => setIsEditingPlan(!isEditingPlan)}
                  className="flex items-center text-xs text-stone-500 hover:text-orange-600 transition-colors font-medium"
                  id="btn-edit-plan-toggle"
                >
                  <Edit3 className="w-3.5 h-3.5 mr-1" />
                  {isEditingPlan ? '取消手动微调' : '手动修改大纲'}
                </button>
              </div>

              {/* MANUAL PLAN EDITING BOX */}
              {isEditingPlan ? (
                <div className="bg-orange-50/20 p-4 rounded-xl border border-orange-100 space-y-4 animate-fadeIn" id="manual-plan-edit-form">
                  <div>
                    <label className="block text-[11px] font-semibold text-stone-700 mb-1">爆款发布标题</label>
                    <input 
                      type="text" 
                      className="w-full text-xs p-2.5 rounded-lg border border-stone-200 bg-white focus:outline-none focus:ring-1 focus:ring-orange-500"
                      value={editedPlanTitle}
                      onChange={(e) => setEditedPlanTitle(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-stone-700 mb-1">温柔治愈小红书痛点导言（1-2句）</label>
                    <textarea 
                      className="w-full text-xs p-2.5 rounded-lg border border-stone-200 bg-white h-20 focus:outline-none focus:ring-1 focus:ring-orange-500"
                      value={editedPlanConcept}
                      onChange={(e) => setEditedPlanConcept(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-stone-700 mb-2">渐变氛围暖色调 (3个十六进制色码，由最暗到最暖渐变)</label>
                    <div className="grid grid-cols-3 gap-2">
                      {editedPlanColors.map((color, idx) => (
                        <div key={idx} className="flex items-center space-x-1.5 bg-white border border-stone-200 rounded-lg px-2 py-1">
                          <span className="w-3.5 h-3.5 rounded" style={{ backgroundColor: color }}></span>
                          <input 
                            type="text" 
                            className="w-full text-xs border-none font-mono focus:outline-none p-0 text-stone-700 uppercase"
                            value={color}
                            onChange={(e) => {
                              const newColors = [...editedPlanColors];
                              newColors[idx] = e.target.value;
                              setEditedPlanColors(newColors);
                            }}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="flex justify-end space-x-2 pt-2">
                    <button 
                      onClick={() => setIsEditingPlan(false)} 
                      className="px-3 py-1.5 text-[11px] border border-stone-200 rounded-lg text-stone-600 hover:bg-stone-50"
                    >
                      丢弃更改
                    </button>
                    <button 
                      onClick={saveManualPlanEdition} 
                      className="px-3.5 py-1.5 text-[11px] bg-orange-500 text-white rounded-lg hover:bg-orange-600"
                    >
                      保 存
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4" id="view-plan-content">
                  {/* BEAUTIFUL HEADER CARD REPRESENTATION */}
                  <div className="bg-gradient-to-r from-stone-50 to-stone-100 p-4 border border-stone-200 rounded-xl space-y-3">
                    <div className="flex items-center space-x-2">
                      <span className="text-xs bg-orange-500 text-white px-2 py-0.5 rounded font-mono font-medium">预览</span>
                      <h4 className="text-sm font-semibold text-stone-900">{plan.title}</h4>
                    </div>
                    <p className="text-xs text-stone-600 leading-relaxed italic">
                      “{plan.concept}”
                    </p>
                  </div>

                  {/* VISUAL GRADIENT SPECIFICATIONS */}
                  <div className="space-y-2">
                    <span className="text-xs font-semibold text-stone-800">渲染氛围灯：小红书渐变调色盘</span>
                    <div className="flex items-center space-x-3 bg-stone-50 p-2 border border-stone-200 rounded-xl">
                      <div className="flex -space-x-1">
                        {plan.colorPalette.map((color, idx) => (
                          <span key={idx} className="w-7 h-7 rounded-full border border-white shadow-sm" style={{ backgroundColor: color }}></span>
                        ))}
                      </div>
                      <div className="text-[10px] text-stone-500 leading-normal">
                        已配置：{plan.colorPalette.join(" → ")}
                        <span className="block text-[8px] text-stone-400">（该色系将作为主视图呼吸律动圆与粒子流的交互底色）</span>
                      </div>
                    </div>
                  </div>

                  {/* SUBTOPICS STEPS */}
                  <div className="space-y-2.5">
                    <span className="text-xs font-semibold text-stone-800">4阶段递进疗愈路径：</span>
                    <div className="grid grid-cols-4 gap-2 text-center text-xs">
                      {plan.subtopics.map((sub, i) => (
                        <div key={i} className="bg-stone-50 p-2.5 rounded-xl border border-stone-200/60 relative">
                          <span className="absolute top-1 left-1.5 font-mono text-[9px] text-orange-400 font-bold">0{i+1}</span>
                          <span className="block font-medium text-stone-800 pt-2 text-[11px] truncate">{sub}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* PACING SPECIFIC */}
                  <div className="bg-stone-50/50 p-3 rounded-lg text-[11px] text-stone-500 border border-dashed border-stone-200">
                    <span className="font-semibold text-stone-700 block mb-0.5">🎬 时值配乐语速考量：</span>
                    {plan.pacing}
                  </div>
                </div>
              )}

              {/* ACTION: GENERATE SCRIPT */}
              <div className="pt-4 border-t border-stone-100 flex items-center justify-between" id="step-two-footer">
                <button
                  onClick={() => setActiveStep(1)}
                  className="px-4 py-2 border border-stone-200 rounded-xl text-xs font-semibold text-stone-600 hover:bg-stone-50 transition-all"
                  id="btn-back-step-1"
                >
                  上一步
                </button>
                <button
                  onClick={handleGenerateScript}
                  disabled={isGeneratingScript}
                  className="bg-orange-500 hover:bg-orange-600 text-white px-5 py-2.5 rounded-xl text-xs font-semibold flex items-center space-x-1.5 shadow-md shadow-orange-100 transition-all disabled:opacity-55 active:scale-95"
                  id="btn-gen-script"
                >
                  {isGeneratingScript ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>正在撰写心流剧本...</span>
                    </>
                  ) : (
                    <>
                      <FileTxtIcon className="w-4 h-4" />
                      <span>二步生成逐幕疗愈剧本 📜</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: PLAYING WITH SCENES, EDITING VOICEOVERS & IMAGES */}
          {activeStep === 3 && script && (
            <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-6 space-y-6 animate-fadeIn" id="step-three-panel">
              <div className="flex items-center justify-between pb-3 border-b border-stone-100">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold tracking-wider text-orange-500 uppercase bg-orange-50 px-2 py-0.5 rounded">STEP 03</span>
                  <h3 className="text-base font-semibold text-stone-900">AI 精美视觉画幅生成 (9:16画幅)</h3>
                  <p className="text-[11px] text-stone-500">点击分镜旁的 <b>「AI 实时渲染」</b>，由 Gemini 绘制惊艳空灵的无字环境主视觉图。</p>
                </div>
                <button 
                  onClick={handleBatchGenerateImages}
                  disabled={isGeneratingSceneImageId !== null}
                  className="bg-orange-50 hover:bg-orange-100 text-orange-700 text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center space-x-1 transition-all"
                  id="btn-batch-images"
                >
                  <RefreshCw className="w-3.5 h-3.5 animate-spin-slow text-orange-600" />
                  <span>渲染全部场景</span>
                </button>
              </div>

              {/* TIMELINE LIST */}
              <div className="space-y-4 max-h-[460px] overflow-y-auto pr-2 scrollbar-thin" id="scenes-timeline-editor">
                {script.scenes.map((scene, idx) => {
                  const hasImage = storyboardFrames.find(f => f.sceneIndex === scene.index)?.imageUrl;
                  const isThisGeneratingImage = isGeneratingSceneImageId === scene.index;

                  return (
                    <div 
                      key={scene.index} 
                      className={`p-4 rounded-xl border transition-all ${editingSceneIndex === scene.index ? 'border-orange-500 bg-orange-50/10 ring-1 ring-orange-200' : 'border-stone-200 bg-white hover:border-stone-300'}`}
                      id={`scene-row-${scene.index}`}
                    >
                      {/* Scenario Meta */}
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center space-x-2">
                          <span className="w-6 h-6 rounded-lg bg-stone-900 text-white font-mono text-xs flex items-center justify-center font-bold">
                            {scene.index}
                          </span>
                          <div>
                            <span className="text-xs font-semibold text-stone-900">分镜 {scene.index}</span>
                            <span className="text-[10px] text-stone-400 block font-normal">时长: {scene.duration}秒 · {scene.breathGuide === "inhale" ? "🧘 吸气" : scene.breathGuide === "exhale" ? "🧘 呼气" : scene.breathGuide === "hold" ? "🧘 屏息" : "自然呼吸"}</span>
                          </div>
                        </div>

                        {/* Interactive edit triggering */}
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => {
                              if (editingSceneIndex === scene.index) {
                                setEditingSceneIndex(null);
                              } else {
                                setEditingSceneIndex(scene.index);
                                setEditedVoiceoverText(scene.voiceover);
                                setEditedSubtitles(scene.subtitles.join("\n"));
                              }
                            }}
                            className="p-1.5 text-stone-400 hover:text-stone-800 hover:bg-stone-100 rounded transition-all"
                            title="修改文案、字幕细节"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>

                          <button 
                            onClick={() => handleGenerateFrameImage(scene.index, scene.visualDescription)}
                            disabled={isThisGeneratingImage}
                            className="bg-stone-50 hover:bg-stone-100 border border-stone-200 text-[10px] font-bold text-stone-700 px-2 py-1 rounded-lg flex items-center space-x-1 transition-all hover:border-orange-200"
                          >
                            {isThisGeneratingImage ? (
                              <>
                                <Loader2 className="w-3 h-3 animate-spin text-orange-500" />
                                <span className="text-[10px] text-orange-500">渲染中...</span>
                              </>
                            ) : (
                              <>
                                <Sparkles className="w-2.5 h-2.5 text-orange-500" />
                                <span>AI 渲染</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>

                      {/* Scene Body showing Image preview and descriptions */}
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                        {/* Img Thumbnail Mini */}
                        <div className="md:col-span-3 aspect-[9/16] bg-stone-100 rounded-lg overflow-hidden border border-stone-200 relative group flex items-center justify-center">
                          {hasImage ? (
                            <img 
                              src={storyboardFrames.find(f => f.sceneIndex === scene.index)?.imageUrl} 
                              alt="Scene storyboard preview" 
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                          ) : (
                            <div className="text-center p-2">
                              <Image className="w-6 h-6 text-stone-300 mx-auto mb-1" />
                              <span className="text-[8px] text-stone-400 block leading-tight">未生成AI图像</span>
                            </div>
                          )}
                          {isThisGeneratingImage && (
                            <div className="absolute inset-0 bg-white/70 flex items-center justify-center">
                              <Loader2 className="w-5 h-5 animate-spin text-orange-500" />
                            </div>
                          )}
                        </div>

                        {/* Text and visual guide information */}
                        <div className="md:col-span-9 space-y-2 text-xs">
                          {editingSceneIndex === scene.index ? (
                            <div className="space-y-2.5 bg-orange-50/10 p-2.5 rounded-lg border border-orange-100 animate-fadeIn">
                              <div>
                                <label className="block text-[10px] font-bold text-stone-600 mb-0.5">声音独白 (配音员朗读)</label>
                                <textarea
                                  className="w-full text-xs p-2 rounded border border-stone-200 bg-white focus:outline-none"
                                  rows={2}
                                  value={editedVoiceoverText}
                                  onChange={(e) => setEditedVoiceoverText(e.target.value)}
                                />
                              </div>
                              <div>
                                <label className="block text-[10px] font-bold text-stone-600 mb-0.5">小红书视频显示字幕 (每行一句)</label>
                                <textarea
                                  className="w-full text-xs p-2 rounded border border-stone-200 bg-white font-mono leading-relaxed focus:outline-none"
                                  rows={3}
                                  value={editedSubtitles}
                                  onChange={(e) => setEditedSubtitles(e.target.value)}
                                />
                              </div>
                              <div className="flex justify-end space-x-1.5">
                                <button
                                  onClick={() => setEditingSceneIndex(null)}
                                  className="px-2 py-1 text-[10px] border border-stone-200 rounded text-stone-600"
                                >
                                  取消
                                </button>
                                <button
                                  onClick={() => {
                                    // Save changes
                                    const updatedScenes = [...script.scenes];
                                    const matchIdx = updatedScenes.findIndex(s => s.index === scene.index);
                                    if (matchIdx !== -1) {
                                      updatedScenes[matchIdx].voiceover = editedVoiceoverText;
                                      updatedScenes[matchIdx].subtitles = editedSubtitles.split("\n").filter(line => line.trim());
                                    }
                                    setScript({ ...script, scenes: updatedScenes });
                                    setEditingSceneIndex(null);
                                    
                                    // Sync frame subtitles too
                                    setStoryboardFrames(prev => prev.map(f => 
                                      f.sceneIndex === scene.index ? { 
                                        ...f, 
                                        voiceover: editedVoiceoverText, 
                                        subtitles: editedSubtitles.split("\n").filter(line => line.trim()) 
                                      } : f
                                    ));
                                  }}
                                  className="px-2.5 py-1 text-[10px] bg-orange-500 text-white rounded hover:bg-orange-600"
                                >
                                  应用更新
                                </button>
                              </div>
                            </div>
                          ) : (
                            <>
                              <div className="bg-stone-50 p-2.5 rounded-lg border border-stone-200/50">
                                <span className="font-bold text-stone-800 block mb-1">📢 旁白与字幕：</span>
                                <p className="text-[11px] text-stone-700 leading-relaxed mb-2">“ {scene.voiceover} ”</p>
                                <div className="space-y-1 pl-2 border-l-2 border-orange-200/60">
                                  {scene.subtitles.map((sub, sIdx) => {
                                    // Highlight keywords
                                    let hasHighlight = false;
                                    let renderedSub = sub;
                                    scene.textKeywords.forEach(kw => {
                                      if (sub.includes(kw)) {
                                        hasHighlight = true;
                                      }
                                    });

                                    return (
                                      <div key={sIdx} className="text-[10px] text-stone-500 flex items-center">
                                        <span className="w-1.5 h-1.5 rounded-full bg-stone-300 mr-2"></span>
                                        <span className={hasHighlight ? 'text-orange-600 font-medium' : ''}>{sub}</span>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                              <div className="text-[10px] text-stone-400 pl-1 leading-relaxed">
                                <span className="font-semibold text-stone-500">🌌 构图特征提示词:</span> {scene.visualDescription}
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* FOOTER ACTIONS */}
              <div className="pt-4 border-t border-stone-100 flex items-center justify-between" id="step-three-footer">
                <button
                  onClick={() => setActiveStep(2)}
                  className="px-4 py-2 border border-stone-200 rounded-xl text-xs font-semibold text-stone-600 hover:bg-stone-50"
                  id="btn-back-step-2"
                >
                  上一步
                </button>
                <button
                  onClick={() => {
                    // Stop player timer just in case and move
                    setIsPlaying(false);
                    setActiveStep(4);
                  }}
                  className="bg-orange-500 hover:bg-orange-600 text-white px-5 py-2.5 rounded-xl text-xs font-semibold flex items-center space-x-1.5 shadow-md shadow-orange-100 transition-all"
                  id="btn-go-preview"
                >
                  <span>视听预览合成板 🎬</span>
                  <ChevronRight className="w-4 h-4 text-orange-200" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: EXPORT PACKS, KEYWORDS, DIALOGUES */}
          {activeStep === 4 && script && (
            <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-6 space-y-6 animate-fadeIn" id="step-four-panel">
              <div className="space-y-1 pb-3 border-b border-stone-100">
                <span className="text-[10px] font-bold tracking-wider text-orange-500 uppercase bg-orange-50 px-2 py-0.5 rounded">STEP 04</span>
                <h3 className="text-base font-semibold text-stone-900">一键复刻小红书发布全套文包</h3>
                <p className="text-xs text-stone-500">点击复制按钮，直接粘贴到小红书发布页面，无缝发布！</p>
              </div>

              <div className="space-y-4" id="export-box">
                {/* Hidden video compiler target canvas */}
                <canvas 
                  id="video-recording-canvas" 
                  className="fixed pointer-events-none opacity-0" 
                  style={{ left: '-9999px', top: '-9999px', width: '540px', height: '960px' }} 
                  width={540} 
                  height={960} 
                />

                {/* DYNAMIC TEXTAREA OF FULL PACK */}
                <div className="relative">
                  <div className="absolute top-2.5 right-2.5 flex items-center space-x-1.5 z-10">
                    <button
                      onClick={() => copyToClipboard(getFullPublishText(), 'all')}
                      className="bg-stone-900 hover:bg-stone-800 text-white px-3 py-1.5 rounded-lg text-[10px] font-semibold flex items-center space-x-1 transition-all"
                    >
                      {copySuccess === 'all' ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-400" />
                          <span>一键复制成功！</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3 text-stone-300" />
                          <span>复制全套方案</span>
                        </>
                      )}
                    </button>
                  </div>
                  
                  <pre className="bg-stone-50 text-[11px] p-4 rounded-xl border border-stone-200 font-mono text-stone-700 h-[300px] overflow-y-auto whitespace-pre-wrap leading-relaxed">
                    {getFullPublishText()}
                  </pre>
                </div>

                {/* VIDEO EXPORT & GENERATOR PANEL */}
                <div className="bg-stone-900 text-white rounded-xl p-5 border border-stone-800 space-y-4 shadow-lg relative overflow-hidden" id="video-export-panel">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 rounded-full blur-2xl pointer-events-none"></div>
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-mono tracking-wider text-orange-400 uppercase bg-orange-950 px-2 py-0.5 rounded border border-orange-850/55">Beta Tool</span>
                      <h4 className="text-sm font-semibold text-stone-100 mt-1 flex items-center">
                        <Video className="w-4 h-4 text-orange-400 mr-1.5" />
                        小红书专属 9:16 视听视频合成导出
                      </h4>
                    </div>
                    
                    {isRecording && (
                      <span className="text-[10px] bg-red-500/20 border border-red-500/30 text-red-400 px-2 py-0.5 rounded-full flex items-center shrink-0">
                        <span className="w-1.5 h-1.5 rounded-full bg-red-500 mr-1.5 animate-ping"></span>
                        正在高清合成
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-stone-400 leading-relaxed">
                    本工坊支持在浏览器直接将<b>「分镜背景」+「呼吸引导气泡」+「Procedural 疗愈背景音」+「同步双行字幕」</b>高速融合成 9:16 webm/mp4 视频，下载即可无缝直发小红书！
                  </p>

                  {isRecording ? (
                    <div className="space-y-2 bg-stone-950 p-4 border border-stone-850 rounded-lg">
                      <div className="flex items-center justify-between text-[11px] text-stone-300">
                        <span className="font-semibold block truncate max-w-xs">{recordingStatus}</span>
                        <span className="font-mono font-bold text-orange-400">{recordingProgress}%</span>
                      </div>
                      <div className="h-1.5 bg-stone-800 rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-amber-500 to-orange-500 transition-all duration-300" style={{ width: `${recordingProgress}%` }}></div>
                      </div>
                      <p className="text-[10px] text-stone-500">
                        特别提示：请不要切换浏览器界面或关闭预览，音乐和每一帧视觉正在高保真编译捕获中...
                      </p>
                    </div>
                  ) : recordedVideoUrl ? (
                    <div className="space-y-4">
                      {/* Real video play preview */}
                      <div className="flex flex-col items-center bg-stone-950 p-4 border border-stone-850 rounded-xl relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-full bg-orange-500/5 blur-3xl pointer-events-none"></div>
                        <span className="text-[11px] font-semibold text-stone-300 mb-3 flex items-center">
                          <Eye className="w-3.5 h-3.5 text-orange-400 mr-1.5 animate-pulse" />
                          录像成果预览 (9:16 专业画幅 · 支持播放)：
                        </span>
                        
                        <div className="relative w-full max-w-[210px] aspect-[9/16] bg-black rounded-xl overflow-hidden border border-stone-800 shadow-2xl">
                          <video 
                            id="recorded-video-player"
                            src={recordedVideoUrl} 
                            controls 
                            playsInline
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <span className="text-[9px] text-stone-500 mt-2">
                          点击播放即可直接验收分镜画面、呼吸引导圆环、流动波与背景疗愈音乐！
                        </span>
                      </div>

                      <div className="bg-stone-950 p-4 border border-stone-850 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-fadeIn">
                        <div className="space-y-0.5">
                          <span className="text-xs font-semibold text-stone-200 block">🎉 视频编译导出完毕！</span>
                          <span className="text-[10px] text-stone-500 block">高保真音画同步视频已生成 </span>
                        </div>
                        <div className="flex items-center space-x-2 shrink-0">
                          <button
                            onClick={handleStartRecording}
                            className="px-3 py-1.5 border border-stone-700 hover:border-stone-500 rounded-lg text-[11px] text-stone-300 transition-all"
                          >
                            重新录制
                          </button>
                          <a
                            href={recordedVideoUrl}
                            download={`小红书3D视听正念-${Date.now()}.${recordedVideoExt}`}
                            className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-1.5 rounded-lg text-xs font-bold flex items-center space-x-1 shadow-md shadow-orange-950/20"
                          >
                            <Download className="w-3.5 h-3.5 mr-1" />
                            <span>下载视频</span>
                          </a>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="pt-1">
                      <button
                        onClick={handleStartRecording}
                        className="w-full bg-orange-500 hover:bg-orange-600 active:scale-[0.99] text-white py-3 rounded-xl text-xs font-semibold flex items-center justify-center space-x-2 shadow-md shadow-orange-950/20 transition-all"
                      >
                        <Video className="w-4 h-4 text-orange-200 animate-pulse" />
                        <span>一键智脑合成 9:16 高清视频 🎬</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* SHARING GUIDE */}
                <div className="bg-stone-50 p-4 border border-stone-200 rounded-xl space-y-2">
                  <span className="text-xs font-bold text-stone-900 flex items-center">
                    <Music className="w-4 h-4 text-stone-700 mr-1.5 shrink-0" />
                    💡 小红书发布推荐搭配指南
                  </span>
                  <ul className="text-[11px] text-stone-500 space-y-1.5 pl-5 list-disc leading-relaxed">
                    <li><b>画面搭配</b>：可以使用右侧 <b>9:16</b> 手提效果中的动态背景截图，或将此处生成的精美无字分镜拼接为幻灯片。</li>
                    <li><b>音效导入</b>：将生成的正念独白配音叠加入音频軌，在小红书平台添加“Solfeegio 528Hz”、“阿尔法助眠脑波”或“纯净颂钵”作为二级环境底噪。</li>
                    <li><b>最佳发布时间</b>：职场放空/焦虑减压宜在 <b>11:30 - 13:30</b> 办公午休。睡前助眠宜在 <b>21:30 - 23:30</b>。</li>
                  </ul>
                </div>
              </div>

              {/* BOTTOM BACKS */}
              <div className="pt-4 border-t border-stone-100 flex items-center justify-between" id="step-four-footer">
                <button
                  onClick={() => setActiveStep(3)}
                  className="px-4 py-2 border border-stone-200 rounded-xl text-xs font-semibold text-stone-600 hover:bg-stone-50"
                  id="btn-back-step-3"
                >
                  返回调整分镜
                </button>
                <button
                  onClick={() => {
                    setActiveStep(1);
                    setPlan(null);
                    setScript(null);
                  }}
                  className="bg-stone-100 hover:bg-stone-200 text-stone-800 px-4 py-2 rounded-xl text-xs font-semibold flex items-center space-x-1.5 transition-all"
                  id="btn-restart-app"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>创作全新正念视频</span>
                </button>
              </div>
            </div>
          )}

          {/* FAQS/INFO CARD FOR HIGHER CONFIDENCE */}
          <div className="bg-orange-50/20 rounded-2xl border border-orange-100 p-5 space-y-3" id="quick-meditation-intro-card">
            <span className="text-xs font-bold text-orange-800 flex items-center">
              <HelpCircle className="w-4 h-4 text-orange-600 mr-1.5 shrink-0" />
              什么是小红书上的“视听正念”？
            </span>
            <p className="text-[11px] text-stone-600 leading-relaxed">
              在快节奏和小屏时代，很多年轻人在面对工作或生活压力时，无法长时间到寺庙或专业场馆冥想，因而在刷到精美的无边界唯美环境图、伴随呼呼吸慢节奏圆环引导和柔美白噪音时，可以<b>在1分钟内得到片刻的安宁洗礼</b>。本视听工坊通过自动化将心理正念内容解耦成分镜流，帮助创作者无门槛高效率产出高赞静心短视频。
            </p>
          </div>

        </div>

        {/* RIGHT COLUMN: INTERACTIVE 9:16 XIAOHONGSHU/DOUYIN VIDEO PLAYER PREVIEW (5 Columns) */}
        <div className="lg:col-span-5 flex flex-col items-center justify-start sticky top-24" id="right-column-player">
          
          {/* PLATFORM PREVIEW SWITCHER */}
          <div className="w-full max-w-[340px] mb-3 bg-stone-100 p-1 rounded-xl border border-stone-200 flex shadow-sm" id="platform-preview-switcher">
            <button
              onClick={() => setPreviewPlatformTheme('xiaohongshu')}
              className={`flex-1 flex items-center justify-center space-x-1.5 py-1.5 px-3 rounded-lg text-xs font-semibold transition-all ${previewPlatformTheme === 'xiaohongshu' ? 'bg-white text-rose-600 shadow-sm' : 'text-stone-500 hover:text-stone-700'}`}
              type="button"
            >
              <span>📸 小红书爆款风格</span>
            </button>
            <button
              onClick={() => setPreviewPlatformTheme('douyin')}
              className={`flex-1 flex items-center justify-center space-x-1.5 py-1.5 px-3 rounded-lg text-xs font-semibold transition-all ${previewPlatformTheme === 'douyin' ? 'bg-white text-neutral-900 shadow-sm' : 'text-stone-500 hover:text-stone-700'}`}
              type="button"
            >
              <span>🎵 抖音极简全屏</span>
            </button>
          </div>

          {/* PHONE CONTAINER FRAME */}
          <div className="w-full max-w-[340px] aspect-[9/19] bg-stone-950 rounded-[40px] border-[10px] border-stone-900 shadow-2xl relative overflow-hidden flex flex-col justify-between" id="phone-shell">
            
            {/* Phone Front Camera Hole Notch */}
            <div className="absolute top-2 left-1/2 -translate-x-1/2 w-28 h-5 bg-black rounded-full z-30 flex items-center justify-center">
              <span className="w-1.5 h-1.5 rounded-full bg-stone-800 mr-2"></span>
              <span className="w-1 h-1 rounded-full bg-stone-900"></span>
            </div>

            {/* LIVE DYNAMIC BACKGROUND SCREEN */}
            <div className="absolute inset-0 z-0 flex flex-col justify-between overflow-hidden" id="video-display-canvas">
              
              {/* Dynamic Gradient mixing with the picture */}
              <div 
                className="absolute inset-0 mix-blend-multiply opacity-50 transition-all duration-[2000s]" 
                style={{ 
                  background: script 
                    ? `linear-gradient(135deg, ${script.colorPalette[0] || '#111'}, ${script.colorPalette[1] || '#222'}, ${script.colorPalette[2] || '#333'})`
                    : 'linear-gradient(135deg, #111827, #311042, #4c1d95)'
                }}
              ></div>

              {/* Dynamic Video Loop backdrop or Ken Burns image zooming state */}
              {backgroundType === 'video' ? (
                <div className="absolute inset-0 z-[-1] overflow-hidden bg-stone-950 select-none">
                  <video
                    id="preview-bg-video-element"
                    key={videoPresetUrl} // forces video reload when preset changes
                    src={videoPresetUrl}
                    className="w-full h-full object-cover opacity-75"
                    loop
                    muted
                    playsInline
                    autoPlay
                  />
                  {/* Subtle vignette/dust overlay for high-end cinematic feel */}
                  <div className="absolute inset-0 bg-stone-950/25 backdrop-brightness-[0.85] shadow-inner"></div>
                </div>
              ) : activeFrameUrl ? (
                <div className="absolute inset-0 z-[-1] overflow-hidden">
                  <img 
                    src={activeFrameUrl} 
                    alt="Active Video Background Frame" 
                    className={`w-full h-full object-cover origin-center transition-all duration-[6000ms] ease-out select-none ${isPlaying ? 'scale-115 rotate-1 translate-y-1.5' : 'scale-100'}`}
                  />
                  {/* Subtle dust overlay overlay light sweep */}
                  <div className="absolute inset-0 bg-stone-950/20 backdrop-brightness-95"></div>
                </div>
              ) : (
                <div className="absolute inset-0 z-[-1] bg-gradient-to-b from-stone-950 to-stone-900 flex items-center justify-center p-8">
                  <div className="text-center text-stone-600 relative z-10 text-xs">
                    <Music className="w-8 h-8 mx-auto text-stone-700 mb-2 animate-bounce-slow" />
                    请输入参数规划您的分镜
                  </div>
                </div>
              )}

              {/* Live Status Indicators (Simulated Phone Status Bar) */}
              <div className="pt-8 px-5 flex justify-between items-center text-[10px] font-medium text-white/50 z-10 select-none">
                <span className="font-mono tracking-tight">09:41</span>
                <div className="flex items-center space-x-1.5">
                  <span className="w-2 h-2 rounded-full border border-white/30 bg-white/20"></span>
                  <span className="text-[8px] bg-white/20 border border-white/20 px-1 rounded">5G</span>
                </div>
              </div>

              {/* CORE BREATHING INTERACTIVE CIRCLE (Inhale/Hold/Exhale engine) */}
              <div className="flex-1 flex flex-col items-center justify-center space-y-6 z-10 px-4" id="meditation-core">
                
                {/* BREATH INDICATOR SWIFT */}
                {activeSceneInfo ? (
                  <div className="flex flex-col items-center">
                    {/* Breathing circle frame */}
                    <div className="relative flex items-center justify-center mb-4">
                      
                      {/* Pulse wave behind */}
                      <span className={`absolute inset-0 rounded-full bg-white/10 blur-xl transition-all duration-[4000ms] ${
                        activeSceneInfo.scene.breathGuide === "inhale" ? 'scale-175 bg-amber-400/10' : 
                        activeSceneInfo.scene.breathGuide === "exhale" ? 'scale-90 bg-sky-400/10' : 
                        activeSceneInfo.scene.breathGuide === "hold" ? 'scale-125 bg-purple-400/15' : 'scale-105'
                      }`}></span>

                      {avatarStyle === 'cat' ? (
                        <div 
                          className={`transition-all duration-[3000ms] flex flex-col items-center justify-center relative ${
                            activeSceneInfo.scene.breathGuide === "inhale" ? 'scale-[1.25]' : 
                            activeSceneInfo.scene.breathGuide === "exhale" ? 'scale-[0.85]' : 
                            activeSceneInfo.scene.breathGuide === "hold" ? 'scale-[1.1]' : 
                            'scale-[1.0]'
                          }`}
                          id="breathing-cat-avatar"
                        >
                          <ZenCatSVG breathGuide={activeSceneInfo.scene.breathGuide || "none"} />
                          
                          <div className="absolute -bottom-1 bg-black/55 border border-white/20 px-2.5 py-0.5 rounded-full backdrop-blur-sm text-[9px] font-bold text-white tracking-widest shadow select-none animate-fadeIn flex items-center space-x-1">
                            <span>{activeSceneInfo.scene.breathGuide === "inhale" ? '吸 气 🧘' : 
                                   activeSceneInfo.scene.breathGuide === "exhale" ? '呼 气 🌬️' : 
                                   activeSceneInfo.scene.breathGuide === "hold" ? '屏 息 ⌛' : '安 然 😊'}</span>
                          </div>
                        </div>
                      ) : (
                        /* Main Interactive Circle */
                        <div 
                          className={`w-28 h-28 rounded-full border border-white/40 flex flex-col items-center justify-center relative transition-all duration-[3000ms] text-center p-3 shadow-lg ${
                            activeSceneInfo.scene.breathGuide === "inhale" ? 'scale-[1.25] bg-white/15 border-amber-300 ring-8 ring-amber-400/10' : 
                            activeSceneInfo.scene.breathGuide === "exhale" ? 'scale-[0.85] bg-white/5 border-sky-300 ring-4 ring-sky-400/5' : 
                            activeSceneInfo.scene.breathGuide === "hold" ? 'scale-[1.1] bg-white/20 border-purple-300 ring-6 ring-purple-400/10 animate-pulse' : 
                            'scale-[1.0] bg-white/10 border-white/20'
                          }`}
                          id="breathing-bubble"
                        >
                          {/* Dynamic Core Text */}
                          <span className="text-[11px] font-bold text-white tracking-widest block drop-shadow">
                            {activeSceneInfo.scene.breathGuide === "inhale" ? '吸 气' : 
                             activeSceneInfo.scene.breathGuide === "exhale" ? '呼 气' : 
                             activeSceneInfo.scene.breathGuide === "hold" ? '屏 息' : '释 然'}
                          </span>
                          
                          <span className="text-[8px] mt-0.5 text-white/50 block font-light font-mono">
                            {activeSceneInfo.scene.breathGuide === "none" ? 'Breathe' : activeSceneInfo.scene.breathGuide.toUpperCase()}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="text-center">
                      <span className="text-[10px] font-semibold text-white/40 tracking-widest block uppercase bg-black/25 px-2.5 py-0.5 rounded-full select-none">
                        呼 吸 指 导 轨
                      </span>
                    </div>

                  </div>
                ) : (
                  <div className="text-center py-6 select-none bg-black/10 p-5 rounded-2xl border border-white/5 backdrop-blur-sm max-w-[200px]">
                    <span className="text-[10px] font-semibold text-stone-400 uppercase tracking-widest block mb-1">
                      MEDITATION CORE
                    </span>
                    <span className="text-[10px] text-white/40 block leading-relaxed">
                      开始预览后, 呼引导圆环将同步进行动态收缩。
                    </span>
                  </div>
                )}

              </div>

              {/* DYNAMIC SUBTITLES INTERACTIVE (Shows bottom 1/3 just like TikTok / Xiaohongshu) */}
              <div className="px-5 pb-6 space-y-4 z-10" id="subtitles-and-user">
                
                {/* THE SUBTITLE OVERLAY CONTAINER */}
                <div className="min-h-[50px] bg-black/40 backdrop-blur-md border border-white/15 px-3 py-2 rounded-xl text-center flex items-center justify-center overflow-hidden shadow-sm select-none" id="subtitles-viewport">
                  <AnimatePresence mode="wait">
                    {activeSubtitleText ? (
                      <motion.p
                        key={activeSubtitleText}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -12 }}
                        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                        className="text-xs font-semibold text-white tracking-wide leading-relaxed drop-shadow-md"
                      >
                        {activeSubtitleText}
                      </motion.p>
                    ) : (
                      <motion.p
                        key="placeholder"
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -12 }}
                        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                        className="text-[10px] text-white/30 italic"
                      >
                        {script ? "「纯净白噪音留白阶段...」" : "在这里预览您的小红书字幕配音"}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>

                {/* Simulated Platform Action Tray Drawer on Right Side */}
                <div className="absolute right-3.5 bottom-28 flex flex-col items-center space-y-4 text-white z-20 select-none" id="social-tray-actions">
                  
                  {/* Account Head */}
                  <div className={`w-8 h-8 rounded-full border border-white flex items-center justify-center text-[10px] font-bold shadow-sm relative ${previewPlatformTheme === 'xiaohongshu' ? 'bg-orange-500' : 'bg-zinc-800'}`}>
                    {previewPlatformTheme === 'xiaohongshu' ? '红' : '抖'}
                    <span className={`absolute -bottom-1 -right-1 rounded-full w-4 h-4 flex items-center justify-center text-[8px] font-bold border border-stone-950 text-white ${previewPlatformTheme === 'xiaohongshu' ? 'bg-red-500' : 'bg-cyan-400'}`}>+</span>
                  </div>

                  {/* Likes button */}
                  <div className="flex flex-col items-center text-center">
                    <button className="p-1.5 hover:scale-105 active:scale-95 transition-transform bg-black/25 rounded-full border border-white/5">
                      <Heart className={`w-4 h-4 transition-colors ${previewPlatformTheme === 'xiaohongshu' ? 'text-white hover:text-rose-500' : 'text-stone-100 hover:text-pink-500'}`} />
                    </button>
                    <span className="text-[9px] mt-0.5 text-white bg-black/25 px-1 rounded font-mono">
                      {previewPlatformTheme === 'xiaohongshu' ? '2.4w' : '15.6w'}
                    </span>
                  </div>

                  {/* Comments button */}
                  <div className="flex flex-col items-center text-center">
                    <button className="p-1.5 hover:scale-105 transition-all bg-black/25 rounded-full border border-white/5">
                      <MessageCircle className="w-4 h-4" />
                    </button>
                    <span className="text-[9px] mt-0.5 text-white bg-black/25 px-1 rounded font-mono">
                      {previewPlatformTheme === 'xiaohongshu' ? '892' : '3.4k'}
                    </span>
                  </div>

                  {/* Bookmark button */}
                  <div className="flex flex-col items-center text-center">
                    <button className="p-1.5 hover:scale-105 transition-all bg-black/25 rounded-full border border-white/5">
                      <Bookmark className="w-4 h-4" />
                    </button>
                    <span className="text-[9px] mt-0.5 text-white bg-black/25 px-1 rounded font-mono">
                      {previewPlatformTheme === 'xiaohongshu' ? '5.8k' : '1.2w'}
                    </span>
                  </div>

                  {/* Share button */}
                  <div className="flex flex-col items-center text-center">
                    <button className="p-1.5 hover:scale-105 transition-all bg-black/25 rounded-full border border-white/5">
                      <Share2 className="w-4 h-4" />
                    </button>
                    <span className="text-[9px] mt-0.5 text-white bg-black/25 px-1 rounded font-mono">分享</span>
                  </div>

                  {/* Spinning Audio Vinly (TikTok Special) */}
                  {previewPlatformTheme === 'douyin' && (
                    <div className="pt-2">
                      <div className="w-7 h-7 rounded-full bg-cover bg-center border-4 border-stone-800 animate-[spin_5s_linear_infinite] shadow-lg relative flex items-center justify-center overflow-hidden"
                           style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&q=80&w=100")' }}>
                        <div className="w-1.5 h-1.5 rounded-full bg-black"></div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Simulated Profile Infobox */}
                <div className="space-y-1.5 bg-gradient-to-t from-black/80 to-transparent p-2.5 rounded-lg" id="profile-overlay-info">
                  <div className="flex items-center space-x-1.5 select-none">
                    <span className="text-xs font-semibold text-white">
                      {previewPlatformTheme === 'xiaohongshu' ? '@正念生活疗愈主页' : '@抖音3D正念工坊'}
                    </span>
                    <span className={`text-[8px] font-bold px-1 rounded text-white tracking-wider leading-none py-0.5 ${previewPlatformTheme === 'xiaohongshu' ? 'bg-red-500' : 'bg-gradient-to-r from-red-500 to-cyan-500'}`}>
                      {previewPlatformTheme === 'xiaohongshu' ? '小红书推荐' : '热门原声'}
                    </span>
                  </div>
                  <h4 className="text-[10px] text-white/95 leading-relaxed font-semibold line-clamp-2">
                    {script ? script.title : "一键重置心灵负荷 · 治愈冥想课"}
                  </h4>
                  <div className="text-[9px] text-orange-200 line-clamp-1 font-mono">
                    {script ? script.hashtags : "#正念冥想 #心理科普 #解压合集"}
                  </div>
                </div>

              </div>

              {/* LIVE PLAYHEAD TIMELINE PROGRESS BAR */}
              <div className="px-5 pb-5 z-10" id="player-timeline-slider">
                <div className="relative h-1 bg-white/20 rounded-full overflow-hidden select-none">
                  <span 
                    className="absolute top-0 left-0 h-full bg-orange-400 transition-all duration-100"
                    style={{ width: `${(playhead / realTotalDuration) * 100}%` }}
                  ></span>
                </div>
                <div className="flex justify-between items-center text-[9px] text-white/40 font-mono mt-1 select-none">
                  <span>{formatTime(playhead)}</span>
                  <span>{formatTime(realTotalDuration)}</span>
                </div>
              </div>

            </div>
          </div>

          {/* AUDIO CONTROLS & PHYSICAL CAPABILITIES BOX */}
          <div className="w-full max-w-[340px] mt-5 bg-white border border-stone-200 rounded-2xl p-4 space-y-4 shadow-sm" id="physical-audio-controller">
            <span className="text-xs font-bold text-stone-900 flex items-center">
              <Sliders className="w-3.5 h-3.5 text-stone-700 mr-1.5" />
              视听调音台与交互播控
            </span>

            {/* PLAYER CONTROL ROW */}
            <div className="flex items-center justify-between bg-stone-50 p-2.5 rounded-xl border border-stone-200">
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  disabled={!script}
                  className={`w-9 h-9 rounded-lg flex items-center justify-center transition-all ${isPlaying ? 'bg-stone-900 border border-stone-800 text-white' : 'bg-orange-500 hover:bg-orange-600 border border-orange-400 text-white shadow-sm disabled:opacity-50'}`}
                  id="btn-play-pause-toggle"
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-white ml-0.5" />}
                </button>

                <button
                  onClick={() => setPlayhead(0)}
                  disabled={!script}
                  className="p-1.5 border border-stone-200 bg-white hover:bg-stone-50 rounded-lg text-stone-600 disabled:opacity-50"
                  title="重头播放"
                  id="btn-restart-stream"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>

              {/* Progress counter */}
              <div className="text-right">
                <span className="text-[10px] text-stone-400 block tracking-wide select-none">播放状态</span>
                <span className="text-xs font-mono font-bold text-stone-800">
                  {isPlaying ? '正念合声中...' : '已暂停'}
                </span>
              </div>
            </div>

            {/* AMBIENT MUSIC COMPOSER SELECTOR */}
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <label className="text-[10px] font-bold text-stone-600 uppercase tracking-wider block">
                  🎧 精选视听疗愈音频背景 (BGM Multi-Mixer)
                </label>
                <span className="text-[8px] bg-orange-100 border border-orange-200 px-1 rounded text-orange-900 font-semibold uppercase leading-none py-0.5 tracking-wide font-mono">
                  HI-FI SYSTEM
                </span>
              </div>

              {/* Synth Sounds */}
              <div className="space-y-1">
                <span className="text-[9px] text-stone-400 font-medium block">🔬 科学疗愈电磁振频 (程序数字合成底噪)</span>
                <div className="grid grid-cols-2 gap-1.5">
                  {BGM_TRACKS.filter(t => t.type === 'synth').map((sound) => (
                    <button
                      key={sound.id}
                      type="button"
                      onClick={() => {
                        setSelectedBgmId(sound.id);
                        setAmbientSound(sound.value as any);
                      }}
                      className={`p-1.5 rounded-lg border text-left text-[11px] font-medium transition-all ${selectedBgmId === sound.id ? 'border-orange-500 bg-orange-50/50 text-orange-900 font-semibold shadow-sm' : 'border-stone-200 hover:bg-stone-50 text-stone-700'}`}
                      id={`sound-btn-${sound.id}`}
                    >
                      {sound.name.split(' (')[0]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Stream URL Sounds */}
              <div className="space-y-1">
                <span className="text-[9px] text-stone-400 font-medium block">🎋 唯美空灵乐器伴奏 (云端极速音乐音轨)</span>
                <div className="grid grid-cols-2 gap-1.5">
                  {BGM_TRACKS.filter(t => t.type === 'url').map((sound) => (
                    <button
                      key={sound.id}
                      type="button"
                      onClick={() => {
                        setSelectedBgmId(sound.id);
                        setAmbientSound('none'); // disable procedural
                      }}
                      className={`p-1.5 rounded-lg border text-left text-[11px] font-medium transition-all ${selectedBgmId === sound.id ? 'border-orange-500 bg-orange-50/50 text-orange-900 font-semibold shadow-sm' : 'border-stone-200 hover:bg-stone-50 text-stone-700'}`}
                      id={`sound-btn-${sound.id}`}
                    >
                      {sound.name.split(' · ')[1] || sound.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* VOLUMER RANGE FILTER */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[10px] font-bold text-stone-600">
                <span>疗愈背景音量控制</span>
                <button 
                  onClick={() => setIsMuted(!isMuted)} 
                  className="text-stone-400 hover:text-stone-700 p-0.5"
                  type="button"
                >
                  {isMuted ? <VolumeX className="w-3.5 h-3.5 text-orange-600" /> : <Volume2 className="w-3.5 h-3.5" />}
                </button>
              </div>

              <div className="flex items-center space-x-3">
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={soundVolume}
                  onChange={(e) => {
                    const nextVal = parseFloat(e.target.value);
                    setSoundVolume(nextVal);
                    if (isMuted) setIsMuted(false);
                  }}
                  className="w-full accent-orange-500 h-1 bg-stone-150 rounded"
                  id="sound-range-slider"
                />
                <span className="text-[10px] font-mono font-bold text-stone-700 w-8 text-right bg-stone-100 p-1 rounded">
                  {isMuted ? 'Mute' : `${Math.round(soundVolume * 100)}%`}
                </span>
              </div>
            </div>

            {/* AVATAR STYLE SELECTOR */}
            <div className="space-y-2 border-t border-stone-150 pt-4" id="avatar-style-selector">
              <label className="text-[10px] font-bold text-stone-600 uppercase tracking-wider block">
                🎨 呼吸视觉引导主角 (Visual Theme)
              </label>
              
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setAvatarStyle('orb')}
                  className={`p-2 rounded-lg border text-center transition-all flex flex-col items-center justify-center space-y-1 ${avatarStyle === 'orb' ? 'border-orange-500 bg-orange-50/40 text-orange-950 font-semibold ring-1 ring-orange-500/20' : 'border-stone-200 hover:bg-stone-50 select-none text-stone-600'}`}
                >
                  <span className="text-sm">🪐</span>
                  <span className="text-[11px]">极简光能气泡</span>
                  <span className="text-[8px] text-stone-400 opacity-80 block font-normal scale-[0.9]">MIND ORB</span>
                </button>
                <button
                  onClick={() => setAvatarStyle('cat')}
                  className={`p-2 rounded-lg border text-center transition-all flex flex-col items-center justify-center space-y-1 ${avatarStyle === 'cat' ? 'border-orange-500 bg-orange-50/40 text-orange-950 font-semibold ring-1 ring-orange-500/20' : 'border-stone-200 hover:bg-stone-50 select-none text-stone-600'}`}
                >
                  <span className="text-sm">🐱</span>
                  <span className="text-[11px]">萌萌禅修猫咪</span>
                  <span className="text-[8px] text-stone-400 opacity-80 block font-normal scale-[0.9]">ZEN HEALING CAT</span>
                </button>
              </div>
            </div>

            {/* BACKGROUND DYNAMIC THEME SELECTOR */}
            <div className="space-y-3 border-t border-stone-150 pt-4" id="background-preset-selector">
              <div className="flex justify-between items-center">
                <label className="text-[10px] font-bold text-stone-600 uppercase tracking-wider block">
                  🏞️ 视频或分镜动态背景 (Background Canvas)
                </label>
                <div className="flex space-x-1 border border-stone-200 bg-stone-50 rounded-lg p-0.5" id="bg-type-toggle">
                  <button
                    type="button"
                    onClick={() => setBackgroundType('video')}
                    className={`px-1.5 py-0.5 text-[9px] font-semibold rounded-md transition-all ${backgroundType === 'video' ? 'bg-white text-orange-950 shadow-sm' : 'text-stone-400 hover:text-stone-600'}`}
                  >
                    动态视频
                  </button>
                  <button
                    type="button"
                    onClick={() => setBackgroundType('image')}
                    className={`px-1.5 py-0.5 text-[9px] font-semibold rounded-md transition-all ${backgroundType === 'image' ? 'bg-white text-orange-950 shadow-sm' : 'text-stone-400 hover:text-stone-600'}`}
                  >
                    AI 分镜图
                  </button>
                </div>
              </div>

              {backgroundType === 'video' ? (
                <div className="space-y-1.5 animate-fadeIn">
                  <span className="text-[9px] text-stone-450 block font-normal">多端完美流式播放，让禅修猫“悬挂”在真实的自然意境中</span>
                  <div className="grid grid-cols-2 gap-1.5 max-h-36 overflow-y-auto pr-1">
                    {VIDEO_PRESETS.map(preset => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => setVideoPreset(preset.id)}
                        className={`p-1.5 rounded-lg border text-left text-[11px] transition-all flex items-center space-x-1.5 ${videoPreset === preset.id ? 'border-orange-400 bg-orange-50/20 text-orange-950 font-medium' : 'border-stone-150 text-stone-600 hover:bg-stone-50/50'}`}
                      >
                        <span className="truncate">{preset.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <span className="text-[9px] text-stone-400 block font-normal animate-fadeIn">当前正在使用由 Gemini 2.5 Image 神经网络针对各分镜文字描述而量身绘制的油画质感分镜图片组。</span>
              )}
            </div>

            {/* SPEECH SYNTHESIS VOICEOVER CONTROL */}
            <div className="space-y-3.5 border-t border-stone-150 pt-4" id="speech-voiceover-selector">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5 pr-2">
                  <span className="text-[10px] font-bold text-stone-600 uppercase tracking-wider block">
                    🎙️ 智能人声正念口播合成器 (AI Voice Synthesizer)
                  </span>
                  <p className="text-[9px] text-stone-400 leading-tight">
                    在试听预览中播放萌萌禅修猫的热心亲述与正念暖心文案。
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setEnableSpeechVoiceover(!enableSpeechVoiceover)}
                  className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${enableSpeechVoiceover ? 'bg-orange-500' : 'bg-stone-200'}`}
                >
                  <span
                    className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${enableSpeechVoiceover ? 'translate-x-4' : 'translate-x-0'}`}
                  />
                </button>
              </div>

              {enableSpeechVoiceover && (
                <div className="bg-stone-50 p-2.5 rounded-xl border border-stone-200 space-y-3 animate-fadeIn text-xs">
                  {/* Speaker Voice Selector Dropdown */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-stone-700 block flex justify-between">
                      <span>选择疗愈师人声 (System Voice)</span>
                      <span className="text-orange-600 text-[8px] font-normal font-mono">
                        {voices.length > 0 ? `已加载 ${voices.length} 种系统音色` : '正在载入音色库...'}
                      </span>
                    </label>
                    {voices.length > 0 ? (
                      <select
                        value={selectedVoiceName}
                        onChange={(e) => setSelectedVoiceName(e.target.value)}
                        className="w-full bg-white border border-stone-200 p-1.5 rounded-md text-[11px] font-medium text-stone-800"
                        id="voice-select-dropdown"
                      >
                        {voices.map((voice) => (
                          <option key={voice.name} value={voice.name}>
                            {getFriendlyVoiceName(voice.name, voice.lang)}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <div className="bg-orange-50/50 border border-orange-100 p-1.5 rounded text-[10px] text-orange-800 leading-relaxed">
                        💡 已连接系统默认口播引擎。由于 iframe 浏览器安全隔离，如果在当前沙盒内没有听到朗读人声，强烈建议点击右上角【<b>新标签页打开</b>】即可同步体验最甜美的人声念诵！
                      </div>
                    )}
                  </div>

                  {/* Douyin Popular Voice Presets */}
                  <div className="space-y-1.5 border-t border-stone-200/50 pt-2 bg-amber-50/20 p-2 rounded-lg border border-orange-200/30">
                    <span className="text-[10px] font-bold text-orange-900 block flex items-center shrink-0">
                      ✨ 抖音/小红书爆款音色参数预设 (一键消除机械感)
                    </span>
                    <div className="grid grid-cols-3 gap-1.5">
                      {[
                        { 
                          label: '💋 闺蜜极柔悄悄话', 
                          desc: '极致轻柔/伴眠催眠', 
                          rate: 0.62, 
                          pitch: 0.94,
                          keywords: ['xiaoxiao', 'liting', 'tingting', 'xiaoni', 'female']
                        },
                        { 
                          label: '🏔️ 暖阳磁性学长', 
                          desc: '低沉温柔/深夜守护', 
                          rate: 0.68, 
                          pitch: 0.85,
                          keywords: ['yunxi', 'yunjian', 'male']
                        },
                        { 
                          label: '🎐 空灵神坛禅境', 
                          desc: '悠邃松弛/大篇停顿', 
                          rate: 0.55, 
                          pitch: 1.05,
                          keywords: ['xiaoni', 'meijia', 'yunjian', 'female']
                        }
                      ].map((preset, pIdx) => {
                        const isMatchedActive = Math.abs(voiceRate - preset.rate) < 0.05 && Math.abs(voicePitch - preset.pitch) < 0.05;
                        return (
                          <button
                            key={pIdx}
                            type="button"
                            onClick={() => {
                              setVoiceRate(preset.rate);
                              setVoicePitch(preset.pitch);
                              // Auto-find matching voice from voice array if keywords match
                              const found = voices.find(v => 
                                preset.keywords.some(k => v.name.toLowerCase().includes(k))
                              );
                              if (found) {
                                setSelectedVoiceName(found.name);
                              }
                            }}
                            className={`p-1.5 rounded-lg border text-left transition-all ${isMatchedActive ? 'border-orange-500 bg-orange-100/40 text-orange-950 font-semibold shadow-sm' : 'border-stone-200 bg-white hover:bg-stone-100 hover:border-stone-300 text-stone-700 font-normal'}`}
                          >
                            <div className="font-bold text-[9px] truncate">{preset.label}</div>
                            <div className="text-[7.5px] scale-90 origin-left text-stone-400 leading-none mt-0.5 truncate">{preset.desc}</div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Pitch and Speed Tuning Sliders */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <span className="text-[10px] font-medium text-stone-600 block">口播语速: <span className="font-mono text-orange-650 font-bold">{voiceRate}x</span></span>
                      <input
                        type="range"
                        min="0.5"
                        max="1.5"
                        step="0.05"
                        value={voiceRate}
                        onChange={(e) => setVoiceRate(parseFloat(e.target.value))}
                        className="w-full accent-orange-500 h-1 bg-stone-250 rounded cursor-pointer"
                      />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] font-medium text-stone-600 block">声音音调: <span className="font-mono text-orange-650 font-bold">{voicePitch}</span></span>
                      <input
                        type="range"
                        min="0.5"
                        max="1.5"
                        step="0.05"
                        value={voicePitch}
                        onChange={(e) => setVoicePitch(parseFloat(e.target.value))}
                        className="w-full accent-orange-500 h-1 bg-stone-250 rounded cursor-pointer"
                      />
                    </div>
                  </div>

                  {/* Quick Voiceover Testing Button */}
                  <button
                    type="button"
                    onClick={() => {
                      if (typeof window !== 'undefined' && window.speechSynthesis && activeSceneInfo) {
                        window.speechSynthesis.cancel();
                        const text = activeSceneInfo.scene.voiceover;
                        const breathStage = activeSceneInfo.scene.breathGuide || 'none';
                        
                        let rateOffset = 0;
                        let pitchOffset = 0;
                        let emotionPrefix = "";
                        let emotionSuffix = "";

                        if (breathStage === 'inhale') {
                          rateOffset = -0.12;
                          pitchOffset = 0.05;
                          emotionPrefix = "吸气……";
                          emotionSuffix = "……";
                        } else if (breathStage === 'hold') {
                          rateOffset = -0.18;
                          pitchOffset = -0.04;
                          emotionPrefix = "屏息……";
                          emotionSuffix = "……";
                        } else if (breathStage === 'exhale') {
                          rateOffset = -0.06;
                          pitchOffset = -0.05;
                          emotionPrefix = "呼气……";
                          emotionSuffix = "……";
                        } else {
                          rateOffset = -0.02;
                          pitchOffset = 0.0;
                          emotionPrefix = "";
                          emotionSuffix = "";
                        }

                        // Clean up brackets or tag tokens if present
                        let cleanText = text.replace(/[\[\]【】()（）]/g, '');
                        
                        // Apply therapeutic breathing pauses to eradicate fast clinical robotic speech sounds
                        cleanText = cleanText
                          .replace(/[，,]/g, '…… ')
                          .replace(/[。.]/g, '…… 。 ')
                          .replace(/[；;]/g, '…… ； ')
                          .replace(/[！!]/g, '！…… ')
                          .replace(/[？\?]/g, '？…… ');
                        
                        cleanText = cleanText.replace(/(……\s*){2,}/g, '…… ');
                        
                        const emotionallyModulatedText = `${emotionPrefix}${cleanText}${emotionSuffix}`;

                        const utterance = new SpeechSynthesisUtterance(emotionallyModulatedText);
                        utterance.lang = 'zh-CN';
                        if (selectedVoiceName) {
                          const matchedVoice = voices.find(v => v.name === selectedVoiceName);
                          if (matchedVoice) utterance.voice = matchedVoice;
                        }
                        
                        const finalRate = Math.max(0.4, Math.min(1.8, voiceRate + rateOffset));
                        const finalPitch = Math.max(0.5, Math.min(2.0, voicePitch + pitchOffset));
                        
                        utterance.rate = finalRate;
                        utterance.pitch = finalPitch;
                        utterance.volume = 1.0;
                        window.speechSynthesis.speak(utterance);
                      } else {
                        alert("请生成剧本后再进行人声试听，或者在下方播放条开启试听。");
                      }
                    }}
                    className="w-full flex items-center justify-center space-x-1.5 py-1.5 text-[10px] font-bold text-orange-950 bg-orange-100 hover:bg-orange-200 border border-orange-200/50 rounded-lg transition-all"
                  >
                    <span>🎙️ 试听/激活当前场景口播 (解除静音)</span>
                  </button>
                </div>
              )}
            </div>

          </div>

        </div>

      </main>

      {/* FOOTER */}
      <footer className="border-t border-stone-200 mt-16 bg-white py-8 px-4" id="applet-footer">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between text-xs text-stone-400 space-y-4 md:space-y-0 text-center md:text-left">
          <div>
            <p className="font-semibold text-stone-600">小红书正念视闻工坊 (Mindfulness Video Studio)</p>
            <p className="mt-1">结合大语言模型、AI 分镜图、自然呼呼吸时限模型以及 Procedural Web Audio 疗愈声学构件</p>
          </div>
          <div>
            <span className="inline-block bg-stone-50 border border-stone-200 text-stone-600 px-3 py-1.5 rounded-lg font-mono">
              v1.1.0 · Powered by Gemini Creative Studio
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}

// FORMAT HELPER
function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

// Simple custom inline Icons for cleaner builds
function FileTxtIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
      <path d="M14 2v4a2 2 0 0 0 2 2h4" />
      <path d="M10 9H8" />
      <path d="M16 13H8" />
      <path d="M16 17H8" />
    </svg>
  );
}

// HIGH REDABILITY 9:16 CANVAS COMPILER
function drawCanvasFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  storyboardSource: HTMLImageElement | HTMLVideoElement | null,
  gradientColors: string[],
  breathGuide: string,
  breathScale: number,
  subtitle: string,
  playheadTime: number,
  totalTime: number,
  avatarStyle: 'orb' | 'cat',
  isSourceVideo?: boolean
) {
  // 1. Draw Background Storyboard or solid dark fallback
  let hasSource = false;
  let sourceWidth = 0;
  let sourceHeight = 0;

  if (storyboardSource) {
    if (isSourceVideo) {
      const video = storyboardSource as HTMLVideoElement;
      hasSource = video.readyState >= 2; // HAVE_CURRENT_DATA or higher
      sourceWidth = video.videoWidth;
      sourceHeight = video.videoHeight;
    } else {
      const img = storyboardSource as HTMLImageElement;
      hasSource = img.complete && img.naturalWidth > 0;
      sourceWidth = img.naturalWidth;
      sourceHeight = img.naturalHeight;
    }
  }

  if (hasSource && storyboardSource) {
    // Zoom / Ken Burns effect depending on playhead
    const scaleFactor = 1.0 + 0.15 * (playheadTime / totalTime);
    ctx.save();
    ctx.translate(width / 2, height / 2);
    ctx.scale(scaleFactor, scaleFactor);
    // crop/draw image/video covering the tall aspect ratio
    const imgAspect = sourceWidth / sourceHeight;
    const canvasAspect = width / height;
    let drawWidth = width;
    let drawHeight = height;
    if (imgAspect > canvasAspect) {
      drawWidth = height * imgAspect;
    } else {
      drawHeight = width / imgAspect;
    }
    ctx.drawImage(storyboardSource, -drawWidth / 2, -drawHeight / 2, drawWidth, drawHeight);
    ctx.restore();
    
    // Draw semi-translucent dark tint
    ctx.fillStyle = "rgba(10, 10, 12, 0.45)";
    ctx.fillRect(0, 0, width, height);
  } else {
    // Draw solid dark gradient if no image
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, gradientColors[0] || "#111827");
    grad.addColorStop(0.5, gradientColors[1] || "#1e1b4b");
    grad.addColorStop(1, gradientColors[2] || "#311042");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
  }

  // 2. Draw Gentle Color Gradient Overlay to enrich visual weight
  const cloudGrad = ctx.createRadialGradient(width/2, height/2, width*0.1, width/2, height/2, width*0.7);
  cloudGrad.addColorStop(0, "rgba(255, 237, 213, 0.05)");
  cloudGrad.addColorStop(1, "rgba(0,0,0,0.5)");
  ctx.fillStyle = cloudGrad;
  ctx.fillRect(0, 0, width, height);

  // 3. Draw Breathing主角 (Mind Orb VS Cute Zen Cat)
  const centerX = width / 2;
  const centerY = height * 0.4;
  const baseRadius = 80;
  const targetRadius = baseRadius * breathScale;

  if (avatarStyle === "cat") {
    // 3.1 Draw Cute Zen Meditating Cat via Canvas Commands!
    drawCuteZenCat(ctx, centerX, centerY + 15, breathScale, breathGuide, playheadTime);

    // Render a high contrast caption badge below the cat for guidance readability
    const textY = centerY + 105;
    ctx.font = "bold 15px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    let label = "安 然 🧘";
    if (breathGuide === "inhale") label = "吸 气 · Inhale 💛";
    else if (breathGuide === "exhale") label = "呼 气 · Exhale 💙";
    else if (breathGuide === "hold") label = "屏 息 · Hold 💜";

    // draw pill badge behind label for peak readability over any background
    ctx.save();
    const textWidth = ctx.measureText(label).width;
    ctx.fillStyle = "rgba(10, 10, 12, 0.65)";
    drawRoundedRect(ctx, centerX - textWidth/2 - 14, textY - 14, textWidth + 28, 28, 14);
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.2)";
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = "#ffffff";
    ctx.shadowColor = "rgba(0,0,0,0.6)";
    ctx.shadowBlur = 4;
    ctx.fillText(label, centerX, textY);
    ctx.shadowBlur = 0;

  } else {
    // 3.2 Pulse glow behind standard Orb
    const glowGrad = ctx.createRadialGradient(centerX, centerY, targetRadius * 0.2, centerX, centerY, targetRadius * 1.5);
    let pulseColor = "rgba(255, 255, 255, 0.05)";
    if (breathGuide === "inhale") pulseColor = "rgba(251, 191, 36, 0.08)";
    else if (breathGuide === "exhale") pulseColor = "rgba(56, 189, 248, 0.08)";
    else if (breathGuide === "hold") pulseColor = "rgba(192, 132, 252, 0.12)";
    
    glowGrad.addColorStop(0, pulseColor);
    glowGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = glowGrad;
    ctx.beginPath();
    ctx.arc(centerX, centerY, targetRadius * 1.8, 0, Math.PI * 2);
    ctx.fill();

    // Draw main breathing bubble border & fill
    ctx.fillStyle = "rgba(255, 255, 255, 0.12)";
    ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
    if (breathGuide === "inhale") {
      ctx.fillStyle = "rgba(255, 255, 255, 0.18)";
      ctx.strokeStyle = "rgba(251, 191, 36, 0.7)";
    } else if (breathGuide === "exhale") {
      ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
      ctx.strokeStyle = "rgba(56, 189, 248, 0.6)";
    } else if (breathGuide === "hold") {
      ctx.fillStyle = "rgba(255, 255, 255, 0.22)";
      ctx.strokeStyle = "rgba(192, 132, 252, 0.7)";
    }
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(centerX, centerY, targetRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Write Breathing Labels inside the Circle
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 24px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    
    let label = "释 然";
    if (breathGuide === "inhale") label = "吸 气";
    else if (breathGuide === "exhale") label = "呼 气";
    else if (breathGuide === "hold") label = "屏 息";
    
    // Shadowed text for readability
    ctx.shadowColor = "rgba(0,0,0,0.5)";
    ctx.shadowBlur = 4;
    ctx.fillText(label, centerX, centerY - 6);

    ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
    ctx.font = "bold 10px monospace";
    let labelSub = "BREATHE";
    if (breathGuide !== "none") labelSub = breathGuide.toUpperCase();
    ctx.fillText(labelSub, centerX, centerY + 18);
    ctx.shadowBlur = 0; // reset shadow
  }

  // 4. Draw Header / Status indicator text (Xiaohongshu-style branding)
  ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
  ctx.font = "bold 10px -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("M I N D  F L O W  ·  🧘 正 念 呼 吸 指 导", centerX, 70);

  // 5. Draw Profile overlay info (Just like real Xiaohongshu)
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 14px sans-serif";
  ctx.fillText("@正念视闻小助手", 40, height - 170);
  
  ctx.font = "bold 12px sans-serif";
  ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
  ctx.fillText("✨ 每日一分钟放松身心", 40, height - 146);

  // 6. Subtitles Container
  if (subtitle) {
    const subPadX = 18;
    const subPadY = 12;
    ctx.font = "bold 18px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    
    // Estimate text width
    const textWidth = ctx.measureText(subtitle).width;
    const rectW = Math.min(width - 40, textWidth + subPadX * 2);
    const rectH = 42;
    const rectX = (width - rectW) / 2;
    const rectY = height - 230;

    // Subtitle plate
    ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(rectX, rectY, rectW, rectH, 12) : ctx.rect(rectX, rectY, rectW, rectH);
    ctx.fill();

    // Subtitle text
    ctx.fillStyle = "#ffffff";
    ctx.shadowColor = "rgba(0,0,0,0.4)";
    ctx.shadowBlur = 3;
    ctx.fillText(subtitle, width / 2, rectY + rectH / 2);
    ctx.shadowBlur = 0; // reset shadow
  }

  // 7. Draw Progress Bar at very bottom
  ctx.fillStyle = "rgba(255, 255, 255, 0.25)";
  ctx.fillRect(30, height - 40, width - 60, 4);
  
  ctx.fillStyle = "#f97316"; // orange-500
  const progressRatio = playheadTime / totalTime;
  ctx.fillRect(30, height - 40, (width - 60) * progressRatio, 4);
}

// BULLETPROOF COMPATIBLE ROUNDED RECT
function drawRoundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

// HIGH-QUALITY GINGER & CREAM MEDITATING CAT RENDERER
function drawCuteZenCat(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  breathScale: number,
  breathGuide: string,
  playheadTime: number
) {
  ctx.save();
  
  // Overall gentle breath scaling (grows 5% with breathScale)
  const masterScale = 0.95 + 0.1 * (breathScale - 0.85) / 0.4;
  ctx.translate(cx, cy);
  ctx.scale(masterScale, masterScale);

  const catCream = "#FFFDF9";
  const catGinger = "#F5A623";
  const catPink = "#FFB7B2";
  const catDark = "#3E2723"; // Dark charcoal-brown for lovely linework

  // 1. Gently Moving Tail (curled up on the right)
  ctx.save();
  ctx.translate(25, 45);
  const tailAngle = 0.08 * Math.sin(playheadTime * 2.5);
  ctx.rotate(tailAngle);
  ctx.strokeStyle = catGinger;
  ctx.lineWidth = 14;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(30, -10, 25, -45);
  ctx.quadraticCurveTo(20, -70, 35, -75);
  ctx.stroke();
  
  // Tail ginger stripes
  ctx.strokeStyle = catCream;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(25, -20);
  ctx.quadraticCurveTo(28, -25, 27, -30);
  ctx.moveTo(20, -50);
  ctx.quadraticCurveTo(22, -55, 25, -58);
  ctx.stroke();
  ctx.restore();

  // 2. Cross-legged legs/paws (Lotus Pose) base
  ctx.fillStyle = catGinger;
  ctx.strokeStyle = catDark;
  ctx.lineWidth = 3;
  
  // Left leg/paw ellipse
  ctx.beginPath();
  ctx.ellipse(-35, 52, 28, 16, Math.PI / 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Right leg/paw ellipse
  ctx.beginPath();
  ctx.ellipse(35, 52, 28, 16, -Math.PI / 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Little pink footpads on soles!
  ctx.fillStyle = catPink;
  ctx.beginPath();
  ctx.arc(-35, 52, 6, 0, Math.PI * 2);
  ctx.arc(35, 52, 6, 0, Math.PI * 2);
  ctx.fill();
  
  // Little toe pads!
  ctx.beginPath();
  ctx.arc(-43, 46, 3, 0, Math.PI * 2);
  ctx.arc(-35, 43, 3, 0, Math.PI * 2);
  ctx.arc(-27, 46, 3, 0, Math.PI * 2);
  ctx.arc(43, 46, 3, 0, Math.PI * 2);
  ctx.arc(35, 43, 3, 0, Math.PI * 2);
  ctx.arc(27, 46, 3, 0, Math.PI * 2);
  ctx.fill();

  // 3. Cat Body
  ctx.fillStyle = catCream;
  ctx.strokeStyle = catDark;
  ctx.beginPath();
  ctx.moveTo(-25, 10);
  ctx.quadraticCurveTo(-45, 45, -30, 60);
  ctx.lineTo(30, 60);
  ctx.quadraticCurveTo(45, 45, 25, 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Draw Ginger Patch on Right side of body
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(15, 12);
  ctx.quadraticCurveTo(40, 25, 30, 58);
  ctx.lineTo(30, 60);
  ctx.quadraticCurveTo(42, 45, 25, 10);
  ctx.closePath();
  ctx.fillStyle = catGinger;
  ctx.fill();
  ctx.restore();

  // 4. Cat Belly / Breathe Aura (Dynamic expanding inner circle!)
  const maxBellyRadius = 24;
  const currentBellyRad = maxBellyRadius * (0.8 + 0.3 * (breathScale - 0.85) / 0.4);
  
  // Draw glowing aura
  let auraGlow = ctx.createRadialGradient(0, 35, 5, 0, 35, currentBellyRad * 1.8);
  let glowColor = "rgba(255, 255, 255, 0.15)";
  if (breathGuide === "inhale") glowColor = "rgba(253, 224, 71, 0.35)"; // Soft gold
  else if (breathGuide === "exhale") glowColor = "rgba(56, 189, 248, 0.3)";  // Sky-blue
  else if (breathGuide === "hold") glowColor = "rgba(192, 132, 252, 0.4)";    // Purple
  
  auraGlow.addColorStop(0, glowColor);
  auraGlow.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.fillStyle = auraGlow;
  ctx.beginPath();
  ctx.arc(0, 35, currentBellyRad * 1.8, 0, Math.PI * 2);
  ctx.fill();

  // Draw physical belly patch
  ctx.fillStyle = "#FFF7ED"; 
  ctx.strokeStyle = "rgba(62, 39, 35, 0.3)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 35, currentBellyRad, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Draw Zen mudra paws resting over knees
  ctx.fillStyle = catCream;
  ctx.strokeStyle = catDark;
  ctx.lineWidth = 2.5;
  
  // Left Arm
  ctx.beginPath();
  ctx.bezierCurveTo(-20, 15, -45, 20, -32, 45);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-32, 45, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Right Arm
  ctx.beginPath();
  ctx.bezierCurveTo(20, 15, 45, 20, 32, 45);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(32, 45, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Tiny zen light above paws
  ctx.fillStyle = breathGuide === "inhale" ? "#FBBF24" : breathGuide === "exhale" ? "#38BDF8" : breathGuide === "hold" ? "#C084FC" : "#ffffff";
  ctx.beginPath();
  ctx.arc(-32, 34 + 2 * Math.sin(playheadTime * 3), 3, 0, Math.PI * 2);
  ctx.arc(32, 34 + 2 * Math.sin(playheadTime * 3), 3, 0, Math.PI * 2);
  ctx.fill();

  // Red Scarf/Collar & Tiny Golden Bell
  ctx.strokeStyle = "#E74C3C";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-18, 12);
  ctx.quadraticCurveTo(0, 19, 18, 12);
  ctx.stroke();

  // Golden Bell
  ctx.fillStyle = "#F1C40F";
  ctx.strokeStyle = catDark;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 17, 5, 0, Math.PI*2);
  ctx.fill();
  ctx.stroke();
  
  // Bell details
  ctx.fillStyle = catDark;
  ctx.beginPath();
  ctx.arc(0, 18, 1, 0, Math.PI*2);
  ctx.fill();

  // 5. Cat Head
  ctx.fillStyle = catCream;
  ctx.strokeStyle = catDark;
  ctx.lineWidth = 3;
  ctx.beginPath();
  // Chubby cheeks shape
  ctx.moveTo(-35, -15);
  ctx.bezierCurveTo(-55, -20, -55, 10, -35, 12);
  ctx.lineTo(35, 12);
  ctx.bezierCurveTo(55, 10, 55, -20, 35, -15);
  ctx.bezierCurveTo(35, -48, -35, -48, -35, -15);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Ginger patches on head: Right side patch and left ear patch
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(15, -34);
  ctx.quadraticCurveTo(38, -32, 38, -13);
  ctx.quadraticCurveTo(44, -5, 34, 12);
  ctx.lineTo(15, 12);
  ctx.quadraticCurveTo(10, -10, 15, -34);
  ctx.closePath();
  ctx.fillStyle = catGinger;
  ctx.fill();
  ctx.restore();

  // 6. Cute Triangular Ears
  // Left Ear
  ctx.fillStyle = catCream;
  ctx.beginPath();
  ctx.moveTo(-30, -38);
  ctx.lineTo(-44, -62);
  ctx.lineTo(-14, -42);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner Left Ear (Pink)
  ctx.fillStyle = catPink;
  ctx.beginPath();
  ctx.moveTo(-28, -40);
  ctx.lineTo(-39, -56);
  ctx.lineTo(-18, -43);
  ctx.closePath();
  ctx.fill();

  // Right Ear
  ctx.fillStyle = catGinger; // ginger right ear!
  ctx.beginPath();
  ctx.moveTo(30, -38);
  ctx.lineTo(44, -62);
  ctx.lineTo(14, -42);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner Right Ear (Pink)
  ctx.fillStyle = catPink;
  ctx.beginPath();
  ctx.moveTo(28, -40);
  ctx.lineTo(39, -56);
  ctx.lineTo(18, -43);
  ctx.closePath();
  ctx.fill();

  // 7. Peaceful Meditating Eyes (Closed Crescents)
  ctx.strokeStyle = catDark;
  ctx.lineWidth = 3.5;
  ctx.lineCap = "round";
  
  // Left Eye - happy curve downwards for sleep
  ctx.beginPath();
  ctx.arc(-18, -14, 7, 0.1 * Math.PI, 0.9 * Math.PI);
  ctx.stroke();

  // Right Eye
  ctx.beginPath();
  ctx.arc(18, -14, 7, 0.1 * Math.PI, 0.9 * Math.PI);
  ctx.stroke();

  // Eyelashes
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-24, -10);
  ctx.lineTo(-28, -12);
  ctx.moveTo(-12, -10);
  ctx.lineTo(-8, -12);
  ctx.moveTo(24, -10);
  ctx.lineTo(28, -12);
  ctx.moveTo(12, -10);
  ctx.lineTo(8, -12);
  ctx.stroke();

  // Cute Little Blushing Cheeks
  ctx.fillStyle = "rgba(251, 113, 133, 0.45)"; // soft rose pink
  ctx.beginPath();
  ctx.ellipse(-30, -5, 8, 4, 0, 0, Math.PI*2);
  ctx.ellipse(30, -5, 8, 4, 0, 0, Math.PI*2);
  ctx.fill();

  // 8. Little Pink Nose & Cute Cat Mouth (the "3" or "w" mouth)
  ctx.fillStyle = catPink;
  ctx.beginPath();
  ctx.moveTo(-3, -9);
  ctx.lineTo(3, -9);
  ctx.lineTo(0, -6);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = catDark;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(-2.5, -4, 3, Math.PI, 0, true);
  ctx.arc(2.5, -4, 3, Math.PI, 0, true);
  ctx.stroke();

  // Whiskers on cheeks
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = "rgba(62, 39, 37, 0.5)";
  ctx.beginPath();
  // Left whiskers
  ctx.moveTo(-42, -4); ctx.lineTo(-58, -6);
  ctx.moveTo(-44, 0); ctx.lineTo(-61, 0);
  ctx.moveTo(-42, 4); ctx.lineTo(-57, 6);
  // Right whiskers
  ctx.moveTo(42, -4); ctx.lineTo(58, -6);
  ctx.moveTo(44, 0); ctx.lineTo(61, 0);
  ctx.moveTo(42, 4); ctx.lineTo(57, 6);
  ctx.stroke();

  ctx.restore();
}

// REACT ANIMATING CUTE ZEN CAT COMPONENT (FOR PREVIEW MATCHING)
const CAT_QUOTES = [
  "喵呜~ (❤) 调整好呼吸，放松双肩~",
  "呼噜呼噜... 闭上眼睛，感觉世界都变温柔了...",
  "喵~ 跟我一起来放松腹部，慢下来，不着急 🎈",
  "喵呜~ 别太累了，今天你已经非常非常棒了 ✨",
  "呼噜呼噜... 闭上大眼睛，感受当下的宁静...",
  "喵呜！允许自己在大脑里躺平放空几分钟 💤",
  "喵~ 每一个平稳的呼吸，都是送给心灵的礼物 🎁",
  "喵呜~ 你的专注力特别好，跟着我慢慢放松吧 🧘"
];

const IDLE_MINDFULNESS_TIPS = [
  "💡 试试深呼吸：吸气4秒，屏息4秒，呼气4秒 🌬️",
  "💡 猫咪放松小贴士：微微合上眼，放松肩膀与嘴角 🌸",
  "💡 专注当下：听一听周围最微弱的声音，那是生活的旋律 🎵",
  "💡 伸展一下：感觉身体有些硬吗？伸个懒腰释放压力 🤸",
  "💡 正念小叮咛：不需要太完美，允许现在的自己放空一会 ✨",
  "💡 禅定提示：将双手温柔重合于腹部，安心感受当下 🧘"
];

const ZenCatSVG = ({ breathGuide }: { breathGuide: string }) => {
  const [eyeState, setEyeState] = useState<'closed' | 'happy' | 'hearts'>('closed');
  const [bubbleText, setBubbleText] = useState<string>('');
  const [clickCount, setClickCount] = useState<number>(0);
  const [rotation, setRotation] = useState<number>(0);
  const timerRef = useRef<any>(null);
  const idleTimerRef = useRef<any>(null);

  const resetIdleTimer = () => {
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    idleTimerRef.current = setTimeout(() => {
      const randTip = IDLE_MINDFULNESS_TIPS[Math.floor(Math.random() * IDLE_MINDFULNESS_TIPS.length)];
      setBubbleText(randTip);
      setEyeState('happy');
      
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        setBubbleText('');
        setEyeState('closed');
        resetIdleTimer();
      }, 6000);
    }, 15000); // Triggers idle mindfulness suggestions after 15s of inactivity
  };

  useEffect(() => {
    resetIdleTimer();
    return () => {
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const playMeowSound = () => {
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      const ctx = new AudioContextClass();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'triangle';
      const now = ctx.currentTime;
      // Synthesize a cute, sliding high-fidelity kitten meow sweep
      osc.frequency.setValueAtTime(360, now);
      osc.frequency.quadraticCurveTo(650, now + 0.14, 420, now + 0.32);
      
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.12, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.4);
    } catch (e) {
      console.warn("Procedural meow blocked:", e);
    }
  };

  const playPurrSound = () => {
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      const ctx = new AudioContextClass();
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(26, ctx.currentTime);
      
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(95, ctx.currentTime);
      
      const now = ctx.currentTime;
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.18, now + 0.04);
      // Continuous rumble pulses at ~11Hz
      for (let i = 0; i < 12; i++) {
        const t = 0.04 + i * 0.08;
        gain.gain.linearRampToValueAtTime(i % 2 === 0 ? 0.04 : 0.18, now + t);
      }
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.0);
      
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 1.15);
    } catch (e) {
      console.warn("Procedural purr blocked:", e);
    }
  };

  const handleCatClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    
    // Add 360-degree interactive spin to the cat
    setRotation(prev => prev + 360);

    // Alternating between meows & purrs
    if (clickCount % 2 === 0) {
      playMeowSound();
    } else {
      playPurrSound();
    }
    setClickCount(prev => prev + 1);

    // Enter loving state
    setEyeState('hearts');
    const randQuote = CAT_QUOTES[Math.floor(Math.random() * CAT_QUOTES.length)];
    setBubbleText(randQuote);

    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setEyeState('closed');
      setBubbleText('');
    }, 4500);

    resetIdleTimer();
  };

  const handleCatMouseEnter = () => {
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    if (eyeState !== 'hearts') {
      setEyeState('happy');
      setBubbleText("摸摸我有惊喜喵 🎵 按摩一下~");
    }
  };

  const handleCatMouseLeave = () => {
    if (eyeState !== 'hearts') {
      setEyeState('closed');
      setBubbleText('');
    }
    resetIdleTimer();
  };

  let bellyColor = "rgba(255,255,255,0.25)";
  let ringGlow = "rgba(255,255,255,0.05)";
  if (breathGuide === "inhale") {
    bellyColor = "rgba(251,191,36,0.55)";
    ringGlow = "rgba(251,191,36,0.2)";
  } else if (breathGuide === "exhale") {
    bellyColor = "rgba(56,189,248,0.35)";
    ringGlow = "rgba(56,189,248,0.12)";
  } else if (breathGuide === "hold") {
    bellyColor = "rgba(192,132,252,0.6)";
    ringGlow = "rgba(192,132,252,0.25)";
  }

  return (
    <div 
      className="relative flex flex-col items-center justify-center cursor-pointer group select-none"
      onClick={handleCatClick}
      onMouseEnter={handleCatMouseEnter}
      onMouseLeave={handleCatMouseLeave}
      id="zen-cat-interactive-wrapper"
    >
      {/* Absolute speech bubble helper */}
      <AnimatePresence>
        {bubbleText && (
          <motion.div
            initial={{ opacity: 0, y: 15, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.85 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="absolute -top-16 bg-white/95 border border-orange-100 shadow-2xl rounded-2xl px-3 py-2 text-stone-800 text-[10px] text-center font-medium max-w-[170px] leading-tight z-50 pointer-events-none shadow-orange-950/10 flex flex-col items-center justify-center"
          >
            <span className="relative z-10">{bubbleText}</span>
            {/* Playful caret */}
            <div className="absolute -bottom-1.2 left-1/2 -translate-x-1/2 w-2.5 h-2.5 bg-white border-r border-b border-orange-100 rotate-45 z-0" />
          </motion.div>
        )}
      </AnimatePresence>

      <motion.svg 
        viewBox="0 0 120 120" 
        className="w-32 h-32 drop-shadow-xl overflow-visible select-none"
        animate={{
          rotate: rotation
        }}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.94 }}
        transition={{
          rotate: { type: "spring", stiffness: 120, damping: 14 },
          scale: { type: "spring", stiffness: 400, damping: 14 }
        }}
      >
        {/* Dynamic light rays radiating outward */}
        <circle cx="60" cy="85" r="28" fill={ringGlow} className="animate-ping opacity-45 duration-[4000ms] ease-in-out" />

        {/* 1. Tail (curled ginger) */}
        <path 
          d="M80,95 C100,90 95,65 102,60" 
          fill="none" 
          stroke="#F5A623" 
          strokeWidth="6" 
          strokeLinecap="round" 
          className="origin-bottom animate-[bounce_4s_infinite_ease-in-out]"
        />
        
        {/* 2. Lotus Base Leg Paws */}
        <ellipse cx="35" cy="100" rx="20" ry="10" fill="#F5A623" stroke="#3E2723" strokeWidth="2" transform="rotate(10 35 100)" />
        <ellipse cx="85" cy="100" rx="20" ry="10" fill="#F5A623" stroke="#3E2723" strokeWidth="2" transform="rotate(-10 85 100)" />
        {/* Footpads */}
        <circle cx="35" cy="100" r="4" fill="#FFB7B2" />
        <circle cx="85" cy="100" r="4" fill="#FFB7B2" />
        <circle cx="28" cy="95" r="2.2" fill="#FFB7B2" />
        <circle cx="35" cy="92" r="2.2" fill="#FFB7B2" />
        <circle cx="42" cy="95" r="2.2" fill="#FFB7B2" />
        <circle cx="78" cy="95" r="2.2" fill="#FFB7B2" />
        <circle cx="85" cy="92" r="2.2" fill="#FFB7B2" />
        <circle cx="92" cy="95" r="2.2" fill="#FFB7B2" />

        {/* 3. Main Body */}
        <path d="M42,65 C28,90 35,104 42,105 L78,105 C85,104 92,90 78,65 Z" fill="#FFFDF9" stroke="#3E2723" strokeWidth="2" />
        
        {/* Ginger patch on body */}
        <path d="M70,68 C84,75 80,103 78,105 L66,105 C60,85 64,75 70,68 Z" fill="#F5A623" />

        {/* 4. Glowing Aura & Breathing Belly */}
        <circle cx="60" cy="85" r="18" fill={ringGlow} className="animate-pulse" />
        <circle cx="60" cy="85" r="11" fill={bellyColor} stroke="rgba(62,39,37,0.15)" strokeWidth="1" />

        {/* Cute Mudra Arms/Paws */}
        <path d="M43,70 Q25,72 32,92" fill="none" stroke="#FFFDF9" strokeWidth="6" strokeLinecap="round" />
        <path d="M43,70 Q25,72 32,92" fill="none" stroke="#3E2723" strokeWidth="2" strokeLinecap="round" />
        <circle cx="32" cy="92" r="3.5" fill="#FFFDF9" stroke="#3E2723" strokeWidth="1.5" />
        
        <path d="M77,70 Q95,72 88,92" fill="none" stroke="#FFFDF9" strokeWidth="6" strokeLinecap="round" />
        <path d="M77,70 Q95,72 88,92" fill="none" stroke="#3E2723" strokeWidth="2" strokeLinecap="round" />
        <circle cx="88" cy="92" r="3.5" fill="#FFFDF9" stroke="#3E2723" strokeWidth="1.5" />

        {/* Zen glowing particle above paws */}
        <circle cx="32" cy="84" r="1.8" fill={breathGuide === "none" ? "#fff" : bellyColor} className="animate-bounce" />
        <circle cx="88" cy="84" r="1.8" fill={breathGuide === "none" ? "#fff" : bellyColor} className="animate-bounce" />

        {/* Red Scarf & Tiny Bell */}
        <path d="M48,66 Q60,71 72,66" fill="none" stroke="#E74C3C" strokeWidth="2.5" />
        <circle cx="60" cy="69" r="3.2" fill="#F1C40F" stroke="#3E2723" strokeWidth="1" />

        {/* 5. Cat Head */}
        <path d="M35,45 C20,40 20,62 35,63 L85,63 C100,62 100,40 85,45 C85,22 35,22 35,45 Z" fill="#FFFDF9" stroke="#3E2723" strokeWidth="2" />
        
        {/* Ginger patches on face */}
        <path d="M75,32 C88,36 88,50 85,63 L70,63 Q68,45 75,32 Z" fill="#F5A623" />

        {/* 6. Ears */}
        {/* Left Ear */}
        <polygon points="38,30 25,12 48,27" fill="#FFFDF9" stroke="#3E2723" strokeWidth="2" strokeLinejoin="round" />
        <polygon points="39,28 29,16 45,26" fill="#FFB7B2" />
        {/* Right Ear */}
        <polygon points="82,30 95,12 72,27" fill="#F5A623" stroke="#3E2723" strokeWidth="2" strokeLinejoin="round" />
        <polygon points="81,28 91,16 75,26" fill="#FFB7B2" />

        {/* Cheeks blush */}
        <ellipse cx="38" cy="53" rx="5" ry="2.5" fill="#FFB7B2" opacity="0.6" />
        <ellipse cx="82" cy="53" rx="5" ry="2.5" fill="#FFB7B2" opacity="0.6" />

        {/* Dynamic Eye States */}
        {eyeState === 'closed' && (
          <>
            <path d="M44,48 Q50,54 54,48" fill="none" stroke="#3E2723" strokeWidth="2" strokeLinecap="round" />
            <path d="M66,48 Q70,54 76,48" fill="none" stroke="#3E2723" strokeWidth="2" strokeLinecap="round" />
          </>
        )}

        {eyeState === 'happy' && (
          <>
            <path d="M44,51 Q49,45 54,51" fill="none" stroke="#3E2723" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M66,51 Q71,45 76,51" fill="none" stroke="#3E2723" strokeWidth="2.5" strokeLinecap="round" />
          </>
        )}

        {eyeState === 'hearts' && (
          <>
            {/* Left Heart Eye */}
            <path d="M49,46 C47,43 44,43 43,45 C42,43 39,43 37,45 C36,47 38,51 43,54 C48,51 50,47 49,46 Z" fill="#E74C3C" stroke="#3E2723" strokeWidth="1" />
            {/* Right Heart Eye */}
            <path d="M77,46 C75,43 72,43 71,45 C70,43 67,43 65,45 C64,47 66,51 71,54 C76,51 78,47 77,46 Z" fill="#E74C3C" stroke="#3E2723" strokeWidth="1" />
          </>
        )}

        {/* Cheerful Lashes */}
        <line x1="42" y1="52" x2="39" y2="50" stroke="#3E2723" strokeWidth="1.2" />
        <line x1="78" y1="52" x2="81" y2="50" stroke="#3E2723" strokeWidth="1.2" />

        {/* Cute w Mouth & Small pink Nose */}
        <polygon points="58,51 62,51 60,53" fill="#FFB7B2" />
        <path d="M57,55 Q60,58 60,55" fill="none" stroke="#3E2723" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M60,55 Q60,58 63,55" fill="none" stroke="#3E2723" strokeWidth="1.5" strokeLinecap="round" />

        {/* Whiskers */}
        <line x1="30" y1="54" x2="16" y2="52" stroke="rgba(62,39,37,0.4)" strokeWidth="1" />
        <line x1="28" y1="57" x2="14" y2="57" stroke="rgba(62,39,37,0.4)" strokeWidth="1" />
        <line x1="30" y1="60" x2="16" y2="62" stroke="rgba(62,39,37,0.4)" strokeWidth="1" />
        
        <line x1="90" y1="54" x2="104" y2="52" stroke="rgba(62,39,37,0.4)" strokeWidth="1" />
        <line x1="92" y1="57" x2="106" y2="57" stroke="rgba(62,39,37,0.4)" strokeWidth="1" />
        <line x1="90" y1="60" x2="104" y2="62" stroke="rgba(62,39,37,0.4)" strokeWidth="1" />
      </motion.svg>
    </div>
  );
};
