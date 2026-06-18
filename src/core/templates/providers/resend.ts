import { ProviderTemplate } from "../../../types";

const resendTemplate: ProviderTemplate = {
  name: "resend",
  displayName: "Resend",
  category: "email",
  variables: [
    {
      key: "RESEND_API_KEY",
      description: "Your Resend API key",
      required: true,
      secret: true,
      example: "re_xxxxxxxxxxxx"
    },
    {
      key: "EMAIL_FROM",
      description: "Default sender email address",
      required: false,
      secret: false,
      example: "hello@myapp.com"
    }
  ]
};

export default resendTemplate;