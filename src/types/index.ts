export interface EnvVariable {
  key: string;
  description: string;
  required: boolean;
  secret: boolean;        // should never be exposed to client
  example?: string;
  validation?: {
    pattern?: string;     // regex
    message?: string;
  };
}

export interface ProviderTemplate {
  name: string;           // e.g., "supabase"
  displayName: string;    // "Supabase"
  category: "database" | "auth" | "ai" | "payments" | "email" | "storage" | "other";
  variables: EnvVariable[];
}

export interface StackPreset {
  name: string;
  description: string;
  providers: string[];    // array of template names
}