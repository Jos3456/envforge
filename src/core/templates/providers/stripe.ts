import { ProviderTemplate } from "../../../types";

const stripeTemplate: ProviderTemplate = {
  name: "stripe",
  displayName: "Stripe",
  category: "payments",
  variables: [
    {
      key: "STRIPE_SECRET_KEY",
      description: "Stripe secret key – NEVER expose",
      required: true,
      secret: true,
      example: "sk_live_..."
    },
    {
      key: "NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY",
      description: "Stripe publishable key – safe for client",
      required: true,
      secret: false,
      example: "pk_live_..."
    }
  ]
};

export default stripeTemplate;