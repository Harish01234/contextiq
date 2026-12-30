import {
  DeleteObjectCommand,
  PutObjectCommand,
} from "@aws-sdk/client-s3";

import { storageClient } from "@/lib/storage/client";

function bucketName() {
  const bucket = process.env.NEON_STORAGE_BUCKET;

  if (!bucket) {
    throw new Error("NEON_STORAGE_BUCKET is not configured.");
  }

  return bucket;
}

export async function uploadPdfObject(storageKey: string, body: Buffer) {
  await storageClient.send(
    new PutObjectCommand({
      Bucket: bucketName(),
      Key: storageKey,
      Body: body,
      ContentType: "application/pdf",
    }),
  );
}

export async function deletePdfObject(storageKey: string) {
  await storageClient.send(
    new DeleteObjectCommand({
      Bucket: bucketName(),
      Key: storageKey,
    }),
  );
}
