import { z } from "zod";
import superjson from "superjson";

export const schema = z.object({
  albumId: z.number().int().positive(),
});

export type InputType = z.infer<typeof schema>;

// The output is a binary zip file on success, or a JSON error object.
// We define the error type for client-side handling.
export type ErrorOutputType = {
  error: string;
};

/**
 * Fetches an album as a zip file.
 * Note: This is a GET request, so the input is passed as query parameters.
 * The function constructs the URL with query params.
 */
export const getAlbumsDownloadZip = async (
  input: InputType,
  init?: RequestInit
): Promise<{ blob: Blob; filename: string }> => {
  const validatedInput = schema.parse(input);
  const params = new URLSearchParams({
    albumId: validatedInput.albumId.toString(),
  });

  const response = await fetch(`/_api/albums/download-zip?${params.toString()}`, {
    method: "GET",
    ...init,
  });

  if (!response.ok) {
    // If the server returns a JSON error, we parse it and throw an error.
    const errorText = await response.text();
    try {
      const errorObject = superjson.parse<ErrorOutputType>(errorText);
      throw new Error(errorObject.error || "Failed to download album");
    } catch (e) {
      // If parsing fails, throw with the raw text.
      throw new Error(errorText || "Failed to download album");
    }
  }

  // Extract filename from Content-Disposition header
  const contentDisposition = response.headers.get('Content-Disposition') || '';
  const filenameMatch = contentDisposition.match(/filename="([^"]+)"/);
  const filename = filenameMatch?.[1] || `album_${validatedInput.albumId}.zip`;

  // On success, the response body is the zip file blob.
  const blob = await response.blob();
  return { blob, filename };
};