import { ProviderTemplate } from "../../../types";

const supabaseTemplate: ProviderTemplate = {
  name: "supabase",
  displayName: "Supabase",
  category: "database",
  variables: [
    {
      key: "SUPABASE_URL",
      description: "Your Supabase project URL",
      required: true,
      secret: false,
      example: "https://abc123.supabase.co"
    },
    {
      key: "SUPABASE_ANON_KEY",
      description: "The anon/public key – safe for client",
      required: true,
      secret: false,
      example: "eyJhbGciOiJIUzI1NiIs..."
    },
    {
      key: "SUPABASE_SERVICE_ROLE_KEY",
      description: "The service_role key – NEVER expose publicly",
      required: true,
      secret: true,
      example: "eyJhbGciOiJIUzI1NiIs..."
    }
  ]
};

export default supabaseTemplate;