import { ProviderTemplate } from "../../../types";

const clerkTemplate: ProviderTemplate = {
  name: "clerk",
  displayName: "Clerk",
  category: "auth",
  variables: [
    {
      key: "NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY",
      description: "Clerk frontend API key",
      required: true,
      secret: false
    },
    {
      key: "CLERK_SECRET_KEY",
      description: "Clerk backend secret key",
      required: true,
      secret: true
    }
  ]
};

export default clerkTemplate;