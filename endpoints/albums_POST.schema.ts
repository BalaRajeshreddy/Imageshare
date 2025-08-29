import { z } from "zod";
import superjson from "superjson";
import { Selectable } from "kysely";
import { Albums } from '../helpers/schema';

export const schema = z.object({
  name: z.string().min(1, "Album name cannot be empty."),
  description: z.string().optional()
});

export type InputType = z.infer<typeof schema>;

export type OutputType = {
  album: Selectable<Albums>;
};

export const postAlbums = async (
body: InputType,
init?: RequestInit)
: Promise<OutputType> => {
  const validatedInput = schema.parse(body);
  const result = await fetch(`/_api/albums`, {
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