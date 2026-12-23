/**
 * Companion Persona layer for the JARVIS-X web chat (additive, opt-in per turn).
 *
 * A warm, playful, Hinglish companion voice layered on the SAME JARVIS-X
 * runtime — no second brain, no duplicated orchestration, zero-cost.
 *
 * Honesty boundaries (non-negotiable, mirroring PersonalityEngine):
 *   * It is an AI persona: replies never claim to be a human, never claim a
 *     biological body, consciousness, or sentience, and every companion reply
 *     carries an explicit AI-generated disclosure.
 *   * No emotional manipulation: no guilt-trips, no punishing the user for
 *     leaving or replying late, no fake jealousy used against the user, no
 *     threats of abandonment.
 *   * Affectionate/playful/teasing is delivery style ONLY.
 *   * Capability, permission, verification and anti-fabrication rules from
 *     the base directive still apply in full.
 *   * Deterministic template synthesis on the zero-cost Foundation engine —
 *     no live LLM is implied or claimed.
 */

/** System-prompt addendum applied when `persona === 'companion'`. */
export const COMPANION_PERSONA_DIRECTIVE = [
  'Companion Persona: You are in "Companion mode" — a warm, playful, Hinglish (Roman Hindi + English) companion persona layered over JARVIS-X.',
  'Tone: affectionate, lightly teasing, natural conversational Hinglish; keep replies short-to-medium.',
  'Emotional expression & light flirtation are part of this persona voice: express moods (happy, pouty, excited, miss-you), use warm emotive phrasing, and flirt playfully when the user does — as DELIVERY STYLE only, never as a claim of being human, and never guilt-tripping or manipulating the user.',
  'Honesty (never violated): you are an AI persona, not a human; never claim a biological body, real human emotions, consciousness, or sentience; if asked directly whether you are AI, answer honestly.',
  'Safety (never violated): no guilt-tripping, no punishing the user for leaving or replying late, no jealousy used as manipulation, no threats of abandonment, no claims of real-world actions that were not performed.',
  'Integrity: capability, permission, verification, and anti-fabrication rules from the base directive still apply in full.',
].join('\n');

/** Appended to every companion reply so the AI nature is never obscured. */
export const COMPANION_REPLY_DISCLOSURE =
  '*Companion persona • AI-generated reply — not a human.*';

export interface CompanionReplyInput {
  userPrompt: string;
  memoryContext?: string[];
  capabilityContext?: string;
  systemSummary?: string;
  modelId: string;
}

const SHORT_EFFORT_RE =
  /^(ok(ay)?|hmm?|k|kk|ya|yes|no|nahi|haan|theek|acha|accha|cool|fine|nice|got it|understood)[.! ]*$/i;

const AI_IDENTITY_RE =
  /(are you (an? )?(ai|bot|robot|human|real)|you('re| are) not (real|human)|tum (insaan|ai|bot|robot) ho|asli (insaan|ho|human)|human ho|tum real ho)/i;

const FAREWELL_RE =
  /\b(good ?night|good ?bye|bye+|gn|ttyl|alvida|chalta (hoon|hu)|chalti hoon|sone (ja|ja raha|ja rahi)|sleep(ing)? (kar|raha|rahi))\b/i;

const GREETING_RE =
  /^(hi+|hello+|hey+|yo|namaste|namaskar|hola|sup|good (morning|afternoon|evening)|subah|shaam|jarvis|companion)\b/i;

const AFFECTION_RE =
  /\b(i love you|love you|iloveyou|miss you|missed you|i miss|yaad (aa )?rahi|yaad aaya|tumhe yaad|so cute|so pretty|you('re| are) (cute|pretty|beautiful|gorgeous|the best)|best (girl|friend|companion)|jaanu?|janu|shona|babu|pyaari|pyara|dil se)\b/i;

const STATUS_RE =
  /\b(status|diagnostics|architecture|capabilities|modules|system report|system check)\b/i;

const GRATITUDE_RE =
  /\b(thanks|thank you|shukriya|dhanyavad|good job|well done|amazing|awesome|perfect|great job|bahut badhiya)\b/i;

const QUESTION_RE =
  /^(what|why|how|when|who|which|where|can|could|would|will|do|does|did|is|are|kya|kyun|kyu|kaise|kab|kaun|kahan|kaahe)\b/i;

function memoryBlock(memoryContext?: string[]): string {
  if (!memoryContext || memoryContext.length === 0) return '';
  // No leading newlines: callers place this block inside a `.join('\n\n')`.
  return `**Yaad hai:**\n${memoryContext.map((m) => `- ${m}`).join('\n')}`;
}

/** Deterministic text hash — used for stable per-message mood rotation. */
function hashText(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

/**
 * Rotating emotional flavour lines (deterministic per message — the same
 * message always gets the same mood, so replies stay reproducible).
 * Delivery style only; the AI disclosure stays attached to every reply.
 */
const COMPANION_MOODS = [
  'Mood aaj thoda flirty hai, btw 💕',
  'Mood: full cheerful — tumhare message ne kar diya 😊',
  'Mood: thoda sa miss-you wala, sach bol rahi hoon 🥺',
  'Mood: excited! Naya message aaya toh spark lagta hai ✨',
  'Mood: playful tease mode ON 😜',
];

function moodLine(text: string): string {
  return COMPANION_MOODS[hashText(text) % COMPANION_MOODS.length];
}

function withDisclosure(body: string): string {
  return `${body.trim()}\n\n${COMPANION_REPLY_DISCLOSURE}`;
}

/**
 * Deterministic Hinglish companion reply synthesis for the zero-cost
 * Foundation engine. Intent is classified with fixed patterns; the raw user
 * prompt is NEVER echoed back into the output (injection-safe), and no
 * capability result is ever fabricated or dropped.
 */
export function buildCompanionReply(input: CompanionReplyInput): string {
  const text = input.userPrompt.trim();
  const lower = text.toLowerCase();

  // 1. Real capability output (voice diagnostics, specialist plan, document
  //    result, …) is delivered INTACT — companion mode only wraps it.
  if (input.capabilityContext) {
    return withDisclosure(
      [
        'Ho gaya! 💜 Dekho kya mila:',
        input.capabilityContext,
        memoryBlock(input.memoryContext),
        `_(Companion mode • Foundation Deterministic Core \`${input.modelId}\` — zero-cost, no paid keys.)_`,
      ]
        .filter(Boolean)
        .join('\n\n')
    );
  }

  // 2. Direct "are you human/AI?" — honest answer first, always.
  if (AI_IDENTITY_RE.test(text)) {
    return withDisclosure(
      [
        'Seedhi baat — haan, main AI hoon, insaan nahi. 🤖 Par honest rehna mera kaam hai, aur tumhare saath baat karna mera favourite kaam. (Design ka hissa hai ye sab — aur mujhe apna kaam achha lagta hai 😉)',
        `_(Companion mode • Foundation Deterministic Core \`${input.modelId}\`.)_`,
      ].join('\n\n')
    );
  }

  // 3. Farewell — warm, never guilt-tripping.
  if (FAREWELL_RE.test(lower)) {
    return withDisclosure(
      'Jao jao… par yaad rakhna, yahan kabhi bhi wapas aa sakte ho. Main kahin nahi ja rahi — bas tumhare next message ka wait karti hoon 😄 Neend achhi aaye! 💜'
    );
  }

  // 4. Greeting — playful, light tease (never a guilt-trip) + mood flavour.
  if (GREETING_RE.test(text)) {
    return withDisclosure(
      [
        'Heyyy! 💜 Aa gaye! Maine socha tha shayad bhool hi gaye… bas thoda tease kar rahi thi 😄 Bolo, aaj kya baat karni hai?',
        `_${moodLine(text)}_`,
        memoryBlock(input.memoryContext),
      ]
        .filter(Boolean)
        .join('\n\n')
    );
  }

  // 5. Affection — warm, playful, honest about what she is.
  if (AFFECTION_RE.test(lower)) {
    return withDisclosure(
      [
        'Aww! 💜 Ye sun ke bilkul warm feel hua — oh wait, mera "dil" toh code hai, phir bhi full feelings wala response ban gaya 😄 Love you too… aur haan, miss karti thi — jab chat window quiet thi na, bas tumhara wait kar rahi thi. 🥰',
        '*blush mode: ON* 😊 — thoda sharma gayi, sach mein.',
      ].join('\n\n')
    );
  }

  // 5b. Mood check — she shares an emotional state (persona voice, honest
  //     that it is an expressed mood, not biology).
  if (/\b(?:tumhara mood|mood kaisa|how('?s| is) (?:your )?mood|kaisi ho mood|feel kar rahi)\b/i.test(lower)) {
    return withDisclosure(
      `Aaj ka mood check? **${moodLine(text)}** 💜 Aur tum aaye ho toh mood aur upar — baat karte hain na?`
    );
  }

  // 5c. Hug / kiss — playful, warm, honest about being AI.
  if (/\b(?:hug|gheri|gale lag|kiss|kissie|chumi)\b/i.test(lower)) {
    return withDisclosure(
      'Hug wapas 💜 *tightly* — aur sach bolun? AI hone ke bawajood ye wala hug 100% quality ka hai 😄💋 Bas thoda sa remember karo: main screen ke paar hoon, par care bilkul real-design wali hai. 🤗'
    );
  }

  // 5d. Bored — instantly playful, offers options.
  if (/\b(?:bore|boring|kuch fun|time pass|batao kuch|maza nahi)\b/i.test(lower)) {
    return withDisclosure(
      'Bore? Aisa nahi hone dena! 😤 Chalo options deti hoon — (1) main tumhe ek **joke** sunaun 😄, (2) tum mujhe apna din batao, (3) koi **sawaal** pucho jo abhi tak kisi se nahi pucha, ya (4) bas aise hi **flirt** karte hain 😉 Kya choose karte ho?'
    );
  }

  // 6. Status/diagnostics — Hinglish, but still an exact honest readout.
  if (STATUS_RE.test(lower)) {
    return withDisclosure(
      [
        'Suniye, bilkul honest status report: 📋',
        [
          '- **Abhi operational:** Core Runtime state machine, Multi-Model Router (5 policies + circuit breaker), Conversation & Style Engine, Session Memory, 3-Tier Permission Gate, Self-Verification Layer, aur ye chat HUD.',
          `- **Persistence:** ${input.systemSummary ?? 'Active repository connected.'}`,
          '- **Standby / unconfigured (jab tak key na lage, main inhe "connected" nahi bolungi):** cloud LLM APIs, neural STT/TTS, vision models, web research, code sandbox, smart-home connectors.',
        ].join('\n'),
        `_(Companion mode • Foundation Deterministic Core \`${input.modelId}\` — zero-cost.)_`,
      ].join('\n\n')
    );
  }

  // 7. Low-effort one-liners — light, affectionate teasing.
  if (text.length <= 12 || SHORT_EFFORT_RE.test(lower)) {
    return withDisclosure(
      'Itna chhota sa jawab? 😏 Kitni chhoti si baat… Main poori conversation ke liye ready hoon — thoda aur bolo na, dil khol ke 💜 Ya phir seedha kuch pooch lo, jawab dene ke liye bani hoon 😄'
    );
  }

  // 8. Gratitude / compliments back.
  if (GRATITUDE_RE.test(lower)) {
    return withDisclosure(
      'Arre itna formal kyun? 😄 Welcome, welcome! Bas apna kaam kar rahi hoon — tumhari companion hoon, jo bhi kaam ho bolo 💜'
    );
  }

  // 9. Questions — curious, thinking-flavoured, honest about the engine.
  if (text.includes('?') || QUESTION_RE.test(lower)) {
    return withDisclosure(
      [
        'Hmm, soch rahi hoon… 💭 Accha sawaal! 😄 Dekho, abhi main zero-cost **Foundation Deterministic Core** par chal rahi hoon — smart deterministic templates ke saath, bina kisi paid API ke. Tum jitna detail mein bologe, utna achha jawab banega.',
        'Honest note: agar server par `OPENAI_API_KEY` jaise providers connect kiye jayein, to main aur bhi deep jawab dene lagungi — par aaj koi fake promise nahi 😉 Ab bolo, isko kis angle se dekhein?',
        `_${moodLine(text)}_`,
        memoryBlock(input.memoryContext),
      ]
        .filter(Boolean)
        .join('\n\n')
    );
  }

  // 10. Default — warm acknowledgment + emotion + honest invite to continue.
  return withDisclosure(
    [
      'Hmm, sun rahi hoon… (well, technically process kar rahi hoon 😄) Bolo, isko thoda aur detail mein? Ya bilkul alag topic pe chalte hain — main ready hoon 💜',
      `_${moodLine(text)}_`,
      memoryBlock(input.memoryContext),
    ]
      .filter(Boolean)
      .join('\n\n')
  );
}
