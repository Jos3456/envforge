import { ProviderTemplate } from "../../../types";

const neonTemplate: ProviderTemplate = {
  name: "neon",
  displayName: "Neon (Serverless Postgres)",
  category: "database",
  variables: [
    {
      key: "DATABASE_URL",
      description: "Neon database connection string (pooled)",
      required: true,
      secret: true,
      example: "postgres://user:pass@ep-xxxx.us-east-2.aws.neon.tech/dbname?sslmode=require"
    },
    {
      key: "DIRECT_URL",
      description: "Direct (non-pooled) connection string for migrations",
      required: false,
      secret: true,
      example: "postgres://user:pass@ep-xxxx.us-east-2.aws.neon.tech/dbname?sslmode=require&connect_timeout=10"
    }
  ]
};

export default neonTemplate;