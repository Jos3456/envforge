import { ProviderTemplate } from "../../../types";

const cloudinaryTemplate: ProviderTemplate = {
  name: "cloudinary",
  displayName: "Cloudinary",
  category: "storage",
  variables: [
    {
      key: "NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME",
      description: "Your Cloudinary cloud name (safe for client)",
      required: true,
      secret: false,
      example: "my-cloud"
    },
    {
      key: "CLOUDINARY_API_KEY",
      description: "Cloudinary API key",
      required: true,
      secret: true,
      example: "123456789012345"
    },
    {
      key: "CLOUDINARY_API_SECRET",
      description: "Cloudinary API secret",
      required: true,
      secret: true,
      example: "abc123xyz"
    }
  ]
};

export default cloudinaryTemplate;