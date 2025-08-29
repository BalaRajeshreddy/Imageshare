import { z } from "zod";
import superjson from "superjson";
import { Selectable } from "kysely";
import { Images } from '../helpers/schema';

export const schema = z.object({
  albumId: z.number().int().positive(),
  filename: z.string().min(1, "Filename cannot be empty."),
  contentType: z.string().min(1, "Content type cannot be empty."),
  imageData: z.string().min(1, "Image data cannot be empty.") // Base64 encoded string
});

export type InputType = z.infer<typeof schema>;

export type OutputType = {
  image: Selectable<Images>;
};

export const postImages = async (
body: InputType,
init?: RequestInit)
: Promise<OutputType> => {
  const validatedInput = schema.parse(body);
  const result = await fetch(`/_api/images`, {
    method: "POST",
    body: superjson.stringify(validatedInput),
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