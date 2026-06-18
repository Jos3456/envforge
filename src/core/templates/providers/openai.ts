import { ProviderTemplate } from "../../../types";

const openaiTemplate: ProviderTemplate = {
  name: "openai",
  displayName: "OpenAI",
  category: "ai",
  variables: [
    {
      key: "OPENAI_API_KEY",
      description: "Your OpenAI API key",
      required: true,
      secret: true,
      example: "sk-..."
    },
    {
      key: "OPENAI_ORG_ID",
      description: "Your OpenAI organization ID (optional)",
      required: false,
      secret: false,
      example: "org-..."
    }
  ]
};

export default openaiTemplate;