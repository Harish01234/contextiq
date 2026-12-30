import { S3Client } from "@aws-sdk/client-s3";

function requiredEnv(primary: string, fallback: string) {
  const value = process.env[primary] ?? process.env[fallback];

  if (!value) {
    throw new Error(`${primary} is not configured.`);
  }

  return value;
}

export const storageClient = new S3Client({
  region: requiredEnv("AWS_REGION", "NEON_STORAGE_REGION"),
  endpoint: requiredEnv("AWS_ENDPOINT_URL_S3", "NEON_STORAGE_ENDPOINT"),
  credentials: {
    accessKeyId: requiredEnv("AWS_ACCESS_KEY_ID", "NEON_STORAGE_ACCESS_KEY"),
    secretAccessKey: requiredEnv(
      "AWS_SECRET_ACCESS_KEY",
      "NEON_STORAGE_SECRET_KEY",
    ),
  },
  forcePathStyle: true,
});
