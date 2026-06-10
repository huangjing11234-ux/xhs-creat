import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-loaded Gemini AI client to prevent crashing on boot when API key behaves unexpectedly
let aiInstance: GoogleGenAI | null = null;
function getAI() {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not defined in environment variables. Please configure it in Settings > Secrets.");
    }
    aiInstance = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiInstance;
}

// Map Chinese names for better prompt construction
const TOPIC_TRANSLATIONS: Record<string, string> = {
  sleep: "深眠慢波浪 (Deep therapeutic sleep aid & bedtime wind-down / releasing day burden / hypnosis level slow wave, 417Hz/432Hz ambient)",
  morning: "拂晓光沐吸 (Morning mindful rise & energetic body wakeup / deep breathing stretching, 528Hz solar plexus light energy)",
  workstress: "办公桌重置 (Workplace anti-burnout micro-break / brain-reset & stress discharge / 3-minute desk decompression)",
  anxiety: "情绪安全岛 (Anxiety absolute shelter & grounding / wave-like nonjudgmental acceptance / centering and landing on earth)",
  focus: "旷野澄澈镜 (Focus & pure clarity boost / deep flow state / laser concentration anchoring to breathing)",
  selflove: "温柔慈悲体 (Radical self-acceptance & deep loving-kindness / embracing vulnerability / hugging inner child)",
  custom: "自定义专属治愈自愈主题"
};

const TONE_TRANSLATIONS: Record<string, string> = {
  healing: "☕ 温柔治愈系 (Gentle whispering style. Speak like an intimate bedside companion. Use warm, comforting, soft, highly sympathetic second-person Chinese words like '亲爱的你', '放松下坠', '抱一抱自己', '做得很棒了'. Avoid clinical jargon, keep each sentence ultra-soothing, flowy, and comforting.)",
  zen: "🎐 禅意幽远风 (Zen tranquil empty style. Use highly refined, minimalist, sparse Chinese phrases. Emphasize breathing pauses, void space, and natural quietness. Words like '息', '止', '空', '坐', '山', '无'. Very short sentences, slow and silent, letting words drip like ink with generous mental space.)",
  poetic: "⛅ 诗意空灵感 (Poetic ethereal nature metaphor. Paint visual cinematic landscapes with words. Metaphorize emotions as stardust, sea mist, glowing dawn, moss in forests, gentle rain, or floating clouds. Extremely rich, visual, beautiful Chinese literary phrases with high artistic conception.)",
  confident: "🏔️ 坚定拥抱力 (Empowering grounded protective style. Build a strong safe cocoon for the listener. Use deep, grounding, stable, supportive words like '深深扎根', '坚实大地', '全然承托', '别怕', '沉稳安住'. Deliver profound inner strength and unshakeable psychological safety.)"
};

// ==========================================
// FAIL-SAFE ROBUST LOCAL MINDFULNESS TEMPLATE ENGINE
// ==========================================
function getLocalFallbackPlan(topic: string, customTopicText?: string) {
  const plans: Record<string, any> = {
    sleep: {
      title: "🌙 睡前3分钟：放下焦虑，温柔入眠",
      concept: "专为深夜失眠、大脑吵闹群体设计的正念。抚平一天的疲惫，允许自己在此刻卸下全部重担，慢慢沉入宁静黑夜。",
      pacing: "超级舒缓，深沉缓慢，词句之间留足大片空白，营造安全而沉寂的催眠氛围",
      colorPalette: ["#111827", "#1e1b4b", "#311042"],
      subtopics: ["察觉脑中杂音", "释怀今日得失", "感受身体下沉", "进入深层好梦"]
    },
    morning: {
      title: "🌅 晨起5分钟：迎接新一天的饱满呼吸",
      concept: "给身体做个温柔唤醒与舒展，注入轻盈且满载希望的清新晨光，由内而外精神饱满。",
      pacing: "温和自然，平稳舒畅，在轻盈和信心间保持呼吸节律，语速适中",
      colorPalette: ["#fee2e2", "#fef3c7", "#ecfdf5"],
      subtopics: ["感受清晨新风", "拉伸苏醒肌肉", "设定今日意图", "微笑自信出发"]
    },
    workstress: {
      title: "💻 职场慢呼吸：办公桌前的3分钟回能术",
      concept: "迅速切断纷乱的会议和未回复的信息。把肩膀沉下来，让纷心杂念在深呼吸中平稳着陆。",
      pacing: "沉稳宽阔，极速静定，专注于气流的一进一出，拉伸紧绷感",
      colorPalette: ["#f0fdf4", "#dcfce7", "#86efac"],
      subtopics: ["阻断外界喧嚣", "完全放松双肩", "回归一呼一吸", "大脑澄清重启"]
    },
    anxiety: {
      title: "🌊 冲散焦虑：像浪花那样呼出心中巨石",
      concept: "不要对抗多变的焦虑。允许它的到来，然后轻柔地看着它随着呼吸像海浪一般自然褪去。",
      pacing: "宽广自然，沉着辽阔，呼吸节律如同慢速潮起潮落，带来无尽安全感",
      colorPalette: ["#f0f9ff", "#bae6fd", "#7dd3fc"],
      subtopics: ["觉察内心紧绷", "允许波澜存在", "伴随海浪呼气", "扎根坚固大地"]
    },
    focus: {
      title: "🌿 极致专注：心如止水，澄澈当下",
      concept: "斩断一切分割成碎片的注意力，把全部思神轻巧地收拢、温存地安放到眼前呼与吸的安宁里。",
      pacing: "空灵明朗，宁静专注，气清神定，每一次呼吸都为视野增加一分澄明",
      colorPalette: ["#f7fee7", "#dcfce7", "#15803d"],
      subtopics: ["凝聚散乱思绪", "屏气凝神澄净", "剔除琐碎干扰", "沉入心流极境"]
    },
    selflove: {
      title: "🌸 抱抱脆弱的自己：无条件的接纳与关爱",
      concept: "你已经撑了很久，做得极其优秀了。此刻不求完美，唯愿用无限耐心，包容心里的那个小孩。",
      pacing: "极其温柔，柔和亲近，像是最贴心温柔的主理人微声细语下沉，缓慢沉浸",
      colorPalette: ["#fff1f2", "#ffe4e6", "#fbcfe8"],
      subtopics: ["触碰心口温暖", "真诚原谅不完美", "轻柔安抚痛楚", "如花温暖盛开"]
    }
  };

  const selected = plans[topic] || {
    title: `✨ ${customTopicText || "专属冥想"}：寻回内心的松弛感`,
    concept: `针对“${customTopicText || "放松生活"}”量身定制的情感自愈体验。在喧嚣的世界中寻一处纯净的松弛港湾。`,
    pacing: "节奏连贯柔美，伴随沉浸底噪，让情绪在呼吸自愈中完成循环",
    colorPalette: ["#180828", "#240046", "#3c096c"],
    subtopics: ["闭眼倾听内心", "释放纠结情绪", "融化生活重担", "带着喜悦觉醒"]
  };
  return selected;
}

function getLocalFallbackScript(plan: any, duration: number) {
  const subtopics = plan.subtopics || ["起", "承", "转", "合"];
  const numScenes = duration === 30 ? 3 : duration === 60 ? 5 : 7;
  const scenes: any[] = [];
  
  const visualPromptsMap: Record<string, string[]> = {
    sleep: [
      "A peaceful watercolor of smooth deep indigo mist swirling slowly holding soft crescent moon stardust, high contrast portrait, 8k",
      "Calm midnight sea under starfield, ultra minimalist ambient art, pastel light indigo and dark purple",
      "Serene starry cosmos with slow-moving lavender nebulae reflecting deep silent peace, slow motion watercolor paint",
      "Warm cozy bedroom candle light flicker silhouette, slow relaxing night theme digital painting, pastel cozy gradient"
    ],
    morning: [
      "Warm light golden sunrise forest, Ethereal soft fog rays rising through pine trees, high contrast minimalist watercolor",
      "Dew drops on single organic spring leaf glinting in morning amber light, cinematically beautiful, minimalist background",
      "Calm mountain lake reflecting pink coral morning clouds, smooth slow ambient light, 8k digital paint portrait",
      "A soft watercolor abstract gradient of yellow and sage green bringing fresh awakening energy, gentle vector flow"
    ],
    workstress: [
      "Minimalist clean green leaves swaying in high mountain wind, soft morning pastel green watercolor paint",
      "Abstract calming moving ripples in warm pastel turquoise ocean water, ultra clean minimal flat aesthetic art",
      "Deep forest sunlight filtering through leaves, peaceful shadow play on bamboo sticks, calming zen art style",
      "Smooth cream and light olive ink washes blending softly in cinematic liquid motion, extremely relaxing luxury"
    ],
    anxiety: [
      "A wide empty beach with soft pastel blue shoreline waves rolling slowly, clean negative space, relaxing watercolor",
      "Gentle warm sunset clouds parting, revealing endless deep skies, highly aesthetic cinematic perspective, minimalist",
      "Calmer and therapeutic dynamic liquid marble art with blue, lavender and soft gray veins drifting smoothly",
      "Abstract peaceful pastel blue sky with warm brush stroked sunray, tranquil zen art, Xiaohongshu illustration style"
    ],
    focus: [
      "Ethereal transparent water drop falling onto a still pond creating singular perfect ripple, minimalist zen visual, 8k",
      "Single green bamboo stalk centered against empty foggy mist background, vertical composition, cinematic lighting",
      "Abstract neat forest lines with soft focus lens flare, beautiful light rays, calm vector ambient landscape",
      "Smooth geometrical concentric circular waves on sand, peaceful Japanese zen garden top-down perspective, watercolor"
    ],
    selflove: [
      "Warm pink sunset glowing on abstract soft blooming lotus petals, Ethereal cinematic mist, highly healing watercolor",
      "Gentle golden light source glowing on cupped hands silhouette, beautiful emotional atmosphere, warm pink palette",
      "Soft abstract pink and pastel coral cloudscape with shining stardust, beautiful dreams aesthetic, zen illustration",
      "Two minimalist smooth glowing light spheres merging gracefully in an infinite warm violet void, high-end design"
    ],
    general: [
      "Abstract smooth luxury color gradient melting slowly, relaxing visual, highly artistic vertical illustration",
      "Ethereal spiritual valley with gentle stream, soft green moss, cinematic slow motion watercolor paint, 8k resolution",
      "Aesthetic calm landscape with minimal trees, misty skies, warm pastel lighting, high design, trending on social media",
      "Dynamic flowing ink brush stroke abstract painting, slow movement, zen style, minimalist premium background"
    ]
  };

  const getVisual = (idx: number) => {
    let themeKey = "general";
    if (plan.title.includes("睡前") || plan.title.includes("助眠")) themeKey = "sleep";
    else if (plan.title.includes("晨起") || plan.title.includes("唤醒")) themeKey = "morning";
    else if (plan.title.includes("职场") || plan.title.includes("放空") || plan.title.includes("慢呼吸")) themeKey = "workstress";
    else if (plan.title.includes("焦虑") || plan.title.includes("冲散")) themeKey = "anxiety";
    else if (plan.title.includes("专注")) themeKey = "focus";
    else if (plan.title.includes("接纳") || plan.title.includes("自我") || plan.title.includes("脆弱")) themeKey = "selflove";

    const pool = visualPromptsMap[themeKey] || visualPromptsMap.general;
    return pool[idx % pool.length];
  };

  const meditativeSentences = [
    { voiceover: "世界在这一瞬间慢了下来。闭上双眼，感受呼吸温和地穿过指尖。", subtitles: ["世界在瞬息间慢了下来", "请悄悄合上双眼", "感受呼吸温存地穿过身体"], breathGuide: "inhale" },
    { voiceover: "脑海里的喧喧嚷嚷正随风散去。深长吸气... 平静正在缓缓注满你的心房。", subtitles: ["脑海喧闹逐渐散去", "作一深长吸流", "温热的平静正在缓缓注入"], breathGuide: "inhale" },
    { voiceover: "屏息，感受体内这一刻的澄澈。如同无风的湖面，一切安详、自得、舒适。", subtitles: ["静静闭气 享受内心澄澈", "犹如一片温润无风的湖水", "当下你是绝对安全的"], breathGuide: "hold" },
    { voiceover: "缓缓地吐出一气。把多余的自责，积留的紧张，都任由它吐出来、推得极远。", subtitles: ["缓缓舒畅吐气", "将紧压胸口多余的内耗自责", "都任由它消融散尽"], breathGuide: "exhale" },
    { voiceover: "你本就完美，无须额外证明。今天的累，此刻一并原谅，只去拥抱最轻柔的当下。", subtitles: ["这一刻你无须迎合任何人", "你本就清纯优秀", "深情原谅所有的劳累与不舍"], breathGuide: "none" }
  ];

  const sleepSentences = [
    { voiceover: "夜幕正在垂降，窗外的喧杂皆已微声，此刻，夜色独拥你一人。", subtitles: ["夜幕低垂 喧杂散去", "此时此地 房内只独属你", "和耳畔微声起舞的风"], breathGuide: "none" },
    { voiceover: "深情地吸入夜间舒松软烂的温风，温柔包裹你紧缩了一轮的脊梁。", subtitles: ["深深吸气 感受夜色最绵软温和", "如同棉花轻舒展开脊背", "任由周遭温暖包围你"], breathGuide: "inhale" },
    { voiceover: "屏住呼吸，让安稳在血管游移。这里没有必须填写的清单，没有催促的声音。", subtitles: ["闭气屏息 沉入宇宙空谷", "没有没完没了的追逐清单", "只有沉静和满怀的安全"], breathGuide: "hold" },
    { voiceover: "缓缓吐出一胸浊气，让脑骨下沉，将今日琐碎彻底托付给柔软沉睡的大地。", subtitles: ["缓缓吐出所有的沉重执念", "让沉重的脊梁完全坍塌下落", "向深夜摇篮倾吐"], breathGuide: "exhale" },
    { voiceover: "做得够好啦。晚安，我最亲爱的朋友。安心入眠，夜正无限温柔地包裹着你。", subtitles: ["你已经竭尽全力 做得够好啦", "把杂念都归还于风", "祝你拥有无梦美妙的高阶睡眠"], breathGuide: "none" }
  ];

  const morningSentences = [
    { voiceover: "晨光熹微，晨曦正从窗隙轻轻探脸。用第一次呼吸，唤醒每一颗静听的心灵。", subtitles: ["晨光熹微 晨雾拂晓", "用今天的第一口长息", "唤醒所有苏醒萌芽的神经"], breathGuide: "inhale" },
    { voiceover: "深深地吸气。吸进青原树丛的新鲜与芬芳，扩张胸口，迎入朝气生命力。", subtitles: ["深深吸气 汲入晨阳原野", "那饱含花草芳馨的纯澈因子", "感受胸腹徐徐充盈的信心"], breathGuide: "inhale" },
    { voiceover: "屏气安息，让金色光斑落在轻舒的眉头，融解仅剩的疲沓与畏缩。", subtitles: ["微闭眼皮 享受暖金色辉芒", "静静流连于柔和的额中", "积蕴满盈的蓬勃信心"], breathGuide: "hold" },
    { voiceover: "呼气，吐出宿夜残存的多思和不快，轻松迈步，迎接一个崭新清爽的上午。", subtitles: ["呼一长气 涤亮肺腑心宇", "把昨日纠结的不甘与忧愁", "轻松吐空 扫还天空"], breathGuide: "exhale" },
    { voiceover: "晨风徐来，向阳出发。你会做得一如既往般精彩。这一天，微笑去拥抱世界吧。", subtitles: ["今天又是元气满满的生命重启", "挂上笑容 伸伸懒腰", "自信地迈入璀璨一天的崭新旅途"], breathGuide: "none" }
  ];

  const anxietySentences = [
    { voiceover: "焦虑只是天上偶尔晃过的白云，哪怕阴云密布，其上也是永恒澈亮的天空。稳住脚步。", subtitles: ["焦虑只是天空一时游弋的阴云", "哪怕阴云再厚", "也无法抹杀你骨子里的清亮澈然"], breathGuide: "none" },
    { voiceover: "将宽厚温热的掌心轻贴于心房上。深稳吸气，拥抱内心的阵痛，你比想象中坚韧。", subtitles: ["微贴手掌于怦怦心头", "吸气 感觉暖流入体", "你远比自己估计的要强大"], breathGuide: "inhale" },
    { voiceover: "屏住呼吸，向这股惊惶投去温柔一瞥：我会陪着你呢，一切多余风浪都有着陆的时刻。", subtitles: ["屏息当下 安住在寂静里", "允许波折和心颤 陪他待一秒", "风暴正在快速退场"], breathGuide: "hold" },
    { voiceover: "顺滑自然地吐气... 感觉肩膀塌实落地，绷着的拳心舒展开来。一切正在回归平静。", subtitles: ["深深呼气 沉下你的肩膀", "松开攥紧的冰冷指端", "波澜已落 阳光正温柔流洒"], breathGuide: "exhale" },
    { voiceover: "不用做那个没有弱点的超人，原谅这一刻的不知所措。允许一草一木随遇而安，一切都挺好。", subtitles: ["不用一直做那个没有软肋的强人", "原谅这一瞬心跳多出的慌神", "风平浪静，我们慢慢做回自己"], breathGuide: "none" }
  ];

  let selectedSentences = meditativeSentences;
  if (plan.title.includes("睡前") || plan.title.includes("助眠")) selectedSentences = sleepSentences;
  else if (plan.title.includes("晨起") || plan.title.includes("唤醒")) selectedSentences = morningSentences;
  else if (plan.title.includes("焦虑") || plan.title.includes("冲散")) selectedSentences = anxietySentences;

  const sceneDuration = Math.round(duration / numScenes);

  for (let i = 0; i < numScenes; i++) {
    const defaultData = selectedSentences[i % selectedSentences.length];
    scenes.push({
      index: i + 1,
      duration: sceneDuration,
      voiceover: defaultData.voiceover,
      subtitles: defaultData.subtitles,
      visualDescription: getVisual(i),
      breathGuide: defaultData.breathGuide,
      textKeywords: [defaultData.subtitles[0] ? defaultData.subtitles[0].slice(0, 4) : "平静"]
    });
  }

  let sum = scenes.reduce((acc, s) => acc + s.duration, 0);
  if (sum !== duration) {
    scenes[scenes.length - 1].duration += (duration - sum);
  }

  return {
    title: plan.title,
    pacing: plan.pacing,
    colorPalette: plan.colorPalette,
    intro: plan.concept.slice(0, 30) + "...",
    scenes,
    hashtags: "#正念冥想 #解压慢生活 #小红书心理学 #睡前好梦 #心灵修仙"
  };
}

// 1. CONTENT PLANNER API
app.post("/api/mindfulness/plan", async (req, res) => {
  try {
    const { topic, customTopicText, tone, duration } = req.body;
    const ai = getAI();

    const topicLabel = topic === 'custom' ? `自定义主题: ${customTopicText || '正念静心'}` : TOPIC_TRANSLATIONS[topic] || topic;
    const toneLabel = TONE_TRANSLATIONS[tone] || tone;

    const systemPrompt = `You are a professional social media content planner, clinical psychotherapist, and copywriting wizard specializing in Chinese mindfulness, meditation, and mental wellness for high-aesthetic platforms like Xiaohongshu (小红书). 
Your task is to design an engaging, deeply touchable, high-retention mindfulness content concept plan based on the user's requirements. 
The copy must be highly poetic, deeply sympathetic, comforting, and modern. Structure the response strictly in JSON according to the schema provided.`;

    const userPrompt = `我要在小红书上发布一个爆款正念自愈冥想短视频。
以下是我的精确需求：
- 正念主题: ${topicLabel}
- 声音与情感调性: ${toneLabel}
- 预估视频总时长: ${duration} 秒

请为我设计一个极具吸引力、能直击心灵并引发深层情感共振的正念大纲规划方案（包括极具诗意的小红书爆款标题、1-2句让人落泪或感到被轻柔抱着的温柔核心理念、契合情感流动的3个高对比度渐变十六进制色系和受众治愈步骤大纲）。`;

    let response;
    try {
      response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: userPrompt,
        config: {
          systemInstruction: systemPrompt,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: "必填。小红书爆款正念标题，带有温馨表情符号（例如：🌿、✨、🌙）" },
              concept: { type: Type.STRING, description: "必填。本正念视频的核心治愈理念与用户痛点共鸣，用1-2两句温柔诗意的话描述" },
              pacing: { type: Type.STRING, description: "必填。节奏描述，解释旁白和画面的舒缓程度" },
              colorPalette: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "必填。契合本主题的3个HEX十六进制颜色代码组成的渐变配色方案（例如：['#1e1b4b', '#311042', '#4c1d95']）用于背景效果"
              },
              subtopics: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "必填。视频包含的3到4个情感引导阶段或核心论述，每个5-8字左右"
              }
            },
            required: ["title", "concept", "pacing", "colorPalette", "subtopics"]
          }
        }
      });
    } catch (primaryError: any) {
      console.warn("Primary model gemini-3.5-flash failed, attempting fallback model gemini-3.1-flash-lite on planner: ", primaryError.message || primaryError);
      response = await ai.models.generateContent({
        model: "gemini-3.1-flash-lite",
        contents: userPrompt,
        config: {
          systemInstruction: systemPrompt,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: "必填。小红书爆款正念标题，带有温馨表情符号（例如：🌿、✨、🌙）" },
              concept: { type: Type.STRING, description: "必填。本正念视频的核心治愈理念与用户痛点共鸣，用1-2两句温柔诗意的话描述" },
              pacing: { type: Type.STRING, description: "必填。节奏描述，解释旁白和画面的舒缓程度" },
              colorPalette: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "必填。契合本主题的3个HEX十六进制颜色代码组成的渐变配色方案（例如：['#1e1b4b', '#311042', '#4c1d95']）用于背景效果"
              },
              subtopics: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "必填。视频包含的3到4个情感引导阶段或核心论述，每个5-8字左右"
              }
            },
            required: ["title", "concept", "pacing", "colorPalette", "subtopics"]
          }
        }
      });
    }

    const parsedData = JSON.parse(response.text || "{}");
    res.json({ success: true, plan: parsedData });
  } catch (error: any) {
    console.warn("API Error or rate limit hit on planner. Initiating dynamic high-quality fallback preset:", error.message || error);
    const { topic, customTopicText } = req.body;
    const fallback = getLocalFallbackPlan(topic, customTopicText);
    res.json({ success: true, plan: fallback, cachedFallback: true });
  }
});

// 2. DETAILED SCRIPT WRITER API
app.post("/api/mindfulness/script", async (req, res) => {
  const { plan, duration, tone } = req.body;
  try {
    const ai = getAI();

    const toneLabel = TONE_TRANSLATIONS[tone] || tone;

    const systemPrompt = `You are a premium award-winning Chinese mindfulness writer, psychotherapist and therapeutic audio script developer.
You produce incredibly touching, therapeutic scripts tailored for fast-scrolling vertical platforms like Xiaohongshu (小红书), while remaining deeply calm, slow-paced, and zen.
Write of supreme literary quality. Avoid generic or cliché mindfulness statements like "跟着我深呼吸" in every single scene. Instead, use sensory, poetic, comforting and profound language that touches the listener's soul.
Your scripts must be perfectly paced for meditation (slow, with generous pause indicators like "……" in voiceover, roughly 2-3 Chinese characters per second of audio).
Ensure the sum of scene durations adds up exactly or very close to ${duration} seconds.
Your response must strictly match the expected JSON structure.`;

    const userPrompt = `根据以下由内容规划师设计的方案，为我创作一份完整的、带有精确节奏控制和呼吸引导的分镜正念剧本：

【一、正念内容规划】
- 标题: ${plan.title}
- 核心理念: ${plan.concept}
- 节奏要求: ${plan.pacing}
- 调色渐变色系: ${JSON.stringify(plan.colorPalette)}
- 阶段要点: ${plan.subtopics.join(" -> ")}

【二、创作要求】
1. 目标总时长: ${duration} 秒。
2. 场景拆分：将内容分拆为数个连续的分镜（通常30秒分3-4个，60秒分5-6个，90秒分7-9个场景）。首尾两个场景可以当作导入（微风、星光、初次试探吸气等）和结语。
3. 声音文案 (voiceover)：极具疗愈感、能够直击心灵的中文冥想独白词。在文案中穿插逗号或“……”，每秒大约读2个字，文字与场景“时长”需精确匹配。
4. 字幕分句 (subtitles)：小红书爆款排版追求极致简约美感！【绝对禁止】在字幕数组的任何句子中使用逗号（，）、句号（。）、分号或句尾标点！如果有停顿或语气分隔，请在字幕字符串中用单空格“ ”进行分隔（例如，使用“世界开始慢了下来 闭上双眼” 绝对不能出现 “世界开始慢了下来，闭上双眼。”）。每句控制在 6-12 字最佳。
5. 呼吸引导 (breathGuide)：为了增强可操作性，为关键冥想段落设定呼吸状态："inhale"（吸气）、"hold"（屏息）、"exhale"（呼气）或 "none"（无特定呼吸引导，自然呼吸）。
6. 画面视觉设计描述 (visualDescription)：用于提示生成的画面场景。请用高度艺术化、唯美舒缓的英文提示词来描写（例如："A peaceful watercolor of dynamic mist moving through pastel high mountain trees, cinematic lighting, ultra-slow motion, 8k resolution, minimalist"）。

请生成完整的剧本JSON！`;

    let response;
    try {
      response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: userPrompt,
        config: {
          systemInstruction: systemPrompt,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              pacing: { type: Type.STRING },
              colorPalette: { type: Type.ARRAY, items: { type: Type.STRING } },
              intro: { type: Type.STRING, description: "视频首要引言配音" },
              scenes: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    index: { type: Type.INTEGER },
                    duration: { type: Type.INTEGER, description: "此场景时长，单位秒，通常在5-10秒" },
                    voiceover: { type: Type.STRING, description: "该分镜的温柔治愈旁白内容" },
                    subtitles: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                      description: "拆分后的多行字幕，供视频浮现显示"
                    },
                    visualDescription: { type: Type.STRING, description: "此场景的精美英文AI画图提示词，不要包含任何人物、面部等敏感词，偏向自然写意、唯美山水和抽象渐变" },
                    breathGuide: { 
                      type: Type.STRING, 
                      enum: ["inhale", "hold", "exhale", "none"],
                      description: "呼吸引导，供圆环动画进行收缩膨胀"
                    },
                    textKeywords: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                      description: "重点强调并进行特色高亮显示的单字词或短语"
                    }
                  },
                  required: ["index", "duration", "voiceover", "subtitles", "visualDescription", "breathGuide", "textKeywords"]
                }
              },
              hashtags: { type: Type.STRING, description: "小红书热门标签，例如: #正念冥想 #极简主义 #睡前冥想" }
            },
            required: ["title", "pacing", "colorPalette", "intro", "scenes", "hashtags"]
          }
        }
      });
    } catch (primaryError: any) {
      console.warn("Primary model gemini-3.5-flash failed, attempting fallback model gemini-3.1-flash-lite on script writer: ", primaryError.message || primaryError);
      response = await ai.models.generateContent({
        model: "gemini-3.1-flash-lite",
        contents: userPrompt,
        config: {
          systemInstruction: systemPrompt,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              pacing: { type: Type.STRING },
              colorPalette: { type: Type.ARRAY, items: { type: Type.STRING } },
              intro: { type: Type.STRING, description: "视频首要引言配音" },
              scenes: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    index: { type: Type.INTEGER },
                    duration: { type: Type.INTEGER, description: "此场景时长，单位秒，通常在5-10秒" },
                    voiceover: { type: Type.STRING, description: "该分镜的温柔治愈旁白内容" },
                    subtitles: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                      description: "拆分后的多行字幕，供视频浮现显示"
                    },
                    visualDescription: { type: Type.STRING, description: "此场景的精美英文AI画图提示词，不要包含任何人物、面部等敏感词，偏向自然写意、唯美山水和抽象渐变" },
                    breathGuide: { 
                      type: Type.STRING, 
                      enum: ["inhale", "hold", "exhale", "none"],
                      description: "呼吸引导，供圆环动画进行收缩膨胀"
                    },
                    textKeywords: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                      description: "重点强调并进行特色高亮显示的单字词或短语"
                    }
                  },
                  required: ["index", "duration", "voiceover", "subtitles", "visualDescription", "breathGuide", "textKeywords"]
                }
              },
              hashtags: { type: Type.STRING, description: "小红书热门标签，例如: #正念冥想 #极简主义 #睡前冥想" }
            },
            required: ["title", "pacing", "colorPalette", "intro", "scenes", "hashtags"]
          }
        }
      });
    }

    const parsedData = JSON.parse(response.text || "{}");
    res.json({ success: true, script: parsedData });
  } catch (error: any) {
    console.warn("API Error or rate limit hit on detailed script. Initiating fail-safe detailed script rendering:", error.message || error);
    const fallbackScript = getLocalFallbackScript(plan, duration);
    res.json({ success: true, script: fallbackScript, cachedFallback: true });
  }
});

// 3. AI IMAGE GENERATION (STORYBOARD PORTRAIT) API
app.post("/api/mindfulness/generate-image", async (req, res) => {
  try {
    const { prompt, theme } = req.body;
    
    // Default high-quality visual fallbacks based on theme mapping to keep application resilient 
    // even if Gemini 2.5 Image endpoints fail, hit billing flags, or if API keys are basic free tier.
    const fallbackUrls: Record<string, string> = {
      sleep: "https://images.unsplash.com/photo-1507502707541-f369a3b1a102?auto=format&fit=crop&w=1080&q=80", // Calm night sky
      morning: "https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?auto=format&fit=crop&w=1080&q=80", // Sunny morning forest
      workstress: "https://images.unsplash.com/photo-1505118380757-91f5f5632de0?auto=format&fit=crop&w=1080&q=80", // Calm ocean
      anxiety: "https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&w=1080&q=80", // Dusk pastel clouds
      focus: "https://images.unsplash.com/photo-1515003197210-e0cd71810b5f?auto=format&fit=crop&w=1080&q=80", // Single dew green leaf minimalist
      selflove: "https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=1080&q=80", // Dynamic spectrum abstract light
      general: "https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&w=1080&q=80"
    };

    const selectedFallback = fallbackUrls[theme as string] || fallbackUrls.general;

    // Check if the prompt suggests a specific search term or scenery to append to picsum or unsplash
    let unsplashKeyword = "peaceful-meditation";
    if (prompt) {
      if (prompt.toLowerCase().includes("sky") || prompt.toLowerCase().includes("cloud")) unsplashKeyword = "aesthetic-sky";
      else if (prompt.toLowerCase().includes("ocean") || prompt.toLowerCase().includes("water")) unsplashKeyword = "calm-water";
      else if (prompt.toLowerCase().includes("forest") || prompt.toLowerCase().includes("tree")) unsplashKeyword = "zen-forest";
      else if (prompt.toLowerCase().includes("mountain") || prompt.toLowerCase().includes("mist")) unsplashKeyword = "foggy-mountain";
      else if (prompt.toLowerCase().includes("star") || prompt.toLowerCase().includes("cosmos")) unsplashKeyword = "starry-night";
    }
    // Dynamic customized unsplash URL
    const dynamicUnsplashUrl = `https://images.unsplash.com/featured/1080x1920?${encodeURIComponent(unsplashKeyword)},meditation,ambient&sig=${Math.floor(Math.random() * 10000)}`;

    try {
      const ai = getAI();
      const enhancedPrompt = `${prompt || "A peaceful, therapeutic ambient digital art piece for meditation"}. Scenic, no readable text, highly aesthetic, minimalist, trending on Xiaohongshu, rich subtle hues, watercolor oil gradient, calming, 9:16 portrait style.`;
      
      console.log("Attempting Gemini Image generation for prompt:", enhancedPrompt);
      
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [{ text: enhancedPrompt }],
        },
        config: {
          imageConfig: {
            aspectRatio: "9:16",
          },
        },
      });

      let base64Image = "";
      if (response?.candidates?.[0]?.content?.parts) {
        for (const part of response.candidates[0].content.parts) {
          if (part.inlineData?.data) {
            base64Image = part.inlineData.data;
            break;
          }
        }
      }

      if (base64Image) {
        res.json({ 
          success: true, 
          imageUrl: `data:image/png;base64,${base64Image}`,
          isRealAI: true 
        });
      } else {
        throw new Error("No image data found in response parts.");
      }
    } catch (apiError: any) {
      console.warn("Gemini Image generation failed (might require active premium key). Using high-res aesthetic Unsplash fallback. Error details:", apiError.message || apiError);
      // Fail gracefully: Return a beautiful customized unsplash URL so that the app stays 100% operational and gorgeous
      res.json({ 
        success: true, 
        imageUrl: dynamicUnsplashUrl,
        isRealAI: false,
        note: "使用超清环境氛围底图作为设计蓝本（配置高级 API Key 后可解锁本地 AI 图像实时渲染）"
      });
    }
  } catch (error: any) {
    console.error("Global storyboard fallback failure:", error);
    res.status(500).json({ success: false, error: error.message || "Failed to load storyboard visualization" });
  }
});

// Proxy image to prevent canvas cross-origin taint
app.get("/api/mindfulness/proxy-image", async (req, res) => {
  try {
    const imageUrl = req.query.url as string;
    if (!imageUrl) {
      return res.status(400).send("Missing image URL");
    }
    const response = await fetch(imageUrl);
    if (!response.ok) {
      return res.status(response.status).send("Failed to fetch target image");
    }
    const contentType = response.headers.get("content-type") || "image/jpeg";
    res.setHeader("Content-Type", contentType);
    // Add aggressive caching headers to speed up preloading/draw cycles
    res.setHeader("Cache-Control", "public, max-age=86400");
    const arrayBuffer = await response.arrayBuffer();
    res.send(Buffer.from(arrayBuffer));
  } catch (err: any) {
    console.error("Error proxying image:", err);
    res.status(500).send("Error proxying image");
  }
});

// Configure Vite or Static delivery depending on environment
async function setupServer() {
  if (process.env.NODE_ENV !== "production") {
    // Development mode
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production mode
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Mindfulness Video Studio Server] running on http://localhost:${PORT}`);
  });
}

setupServer();
