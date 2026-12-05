import { systemPrompt, type DraftInput } from "../core/tutor";

export const MODEL_ID = "kreationale-lfm3-1.7b";
export const DISPLAY_NAME = "Kreationale LoRA";
export const ADAPTER_BYTES = 32_231_040;
export const ADAPTER_SHA256 = "5d912090c78cc43010980daa7310c586461bc43187248240a3f8984f08946d5e";
export const ADAPTER_FILE = `kreationale-${ADAPTER_SHA256.slice(0, 8)}.gguf`;
export const MODEL_ROOT = "https://huggingface.co/LiquidAI/LFM3-1.7B-GGUF/resolve/cd0c74c575b5c416f3011b5b4c298077f26ca8c2";
export const WEIGHTS = {
  Q4_K_M: { bytes: 1_099_627_808, sha256: "3793e1e6e2266919d6e015287221b41100175a98eddaba92e111aed3b05c93c4" },
  Q5_K_M: { bytes: 1_258_663_200, sha256: "41e51fb0be5f472d323055f2734d986d5a2429570973508fa6322f3f07f6d7f3" },
} as const;
export type Precision = keyof typeof WEIGHTS;
export const weightUrl = (precision: Precision) => `${MODEL_ROOT}/LFM3-1.7B-${precision}.gguf`;
export const downloadSize = (precision: Precision) => `${((WEIGHTS[precision].bytes + ADAPTER_BYTES) / 1e9).toFixed(2)} GB`;

export function tutorMessages(input: DraftInput) {
  const system = systemPrompt(input.pub, input.done, input.rung, input.label, input.attempt);
  return [
    { role: "system" as const, content: input.feedback ? `${system}\nThe last draft exceeded its hint level. Give a shorter hint that reveals less.` : system },
    { role: "user" as const, content: input.message.replace(/<\|/g, "< |").slice(0, 600) },
  ];
}

export const generationOptions = () => ({
  temperature: 0, max_tokens: 96, cache_prompt: true, stream: false as const,
  lora: [{ id: 0, scale: 1 }], chat_template_kwargs: { enable_thinking: false },
});
