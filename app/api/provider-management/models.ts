import { openai as originalOpenAi } from "@ai-sdk/openai";
import { anthropic as originalAnthropic } from "@ai-sdk/anthropic"
import { 
  customProvider,
  createProviderRegistry,
  defaultSettingsMiddleware, 
  wrapLanguageModel 
} from "ai";

export const customOpenai = customProvider({
  languageModels: {
    fast: originalOpenAi("gpt-5-nano"),
    smart: originalOpenAi("gpt-5-mini"),
    reasoning: wrapLanguageModel({
      model: originalOpenAi("gpt-5-nano"),
      middleware: defaultSettingsMiddleware({
        settings: {
          providerOptions: {
            openai: {
              reasoningEffort:"high",
            }
          }
        }
      })
    })
  },
  fallbackProvider: originalOpenAi
})

export const customAnthropic = customProvider({
  languageModels: {
    fast: originalAnthropic("claude-haiku-4-5-20251001"),
    smart: originalAnthropic("claude-sonnet-4-5-20250929")
  },
  fallbackProvider: originalAnthropic
})

export const registry = createProviderRegistry({
  openai: customOpenai,
  anthropic: customAnthropic
})

