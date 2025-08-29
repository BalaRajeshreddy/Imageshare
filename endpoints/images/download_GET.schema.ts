import { z } from "zod";

export const schema = z.object({
  imageId: z.number().int().positive(),
});

export type InputType = z.infer<typeof schema>;

// Output is a file stream, not JSON, so no OutputType is defined here.
// The client helper will handle the blob response.

export const getImagesDownload = async (
  params: InputType,
  init?: RequestInit
): Promise<Blob> => {
  const validatedParams = schema.parse(params);
  const searchParams = new URLSearchParams({
    imageId: validatedParams.imageId.toString(),
  });

  const result = await fetch(
    `/_api/images/download?${searchParams.toString()}`,
    {
      method: "GET",
      ...init,
    }
  );

  if (!result.ok) {
    // Try to parse error as JSON, but fall back to text
    try {
      const errorObject = await result.json();
      throw new Error(errorObject.error || "Failed to download image");
    } catch {
      throw new Error(await result.text());
    }
  }

  return result.blob();
};