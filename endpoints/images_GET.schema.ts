import { z } from "zod";
import superjson from "superjson";
import { Selectable } from "kysely";
import { Images } from '../helpers/schema';

export const schema = z.object({
  albumId: z.number().int().positive()
});

export type InputType = z.infer<typeof schema>;

export type ImageWithUploader = Selectable<Images> & {
  uploaderDisplayName: string;
  uploaderAvatarUrl: string | null;
};

export type OutputType = {
  images: ImageWithUploader[];
};

export const getImages = async (
params: InputType,
init?: RequestInit)
: Promise<OutputType> => {
  const validatedParams = schema.parse(params);
  const searchParams = new URLSearchParams({
    albumId: validatedParams.albumId.toString()
  });

  const result = await fetch(`/_api/images?${searchParams.toString()}`, {
    method: "GET",
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {})
    }
  });
  if (!result.ok) {
    const errorObject = superjson.parse(await result.text());
    throw new Error((errorObject as any)?.error || 'An error occurred');
  }
  return superjson.parse<OutputType>(await result.text());
};