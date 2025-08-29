import { z } from "zod";
import superjson from "superjson";
import { Selectable } from "kysely";
import { Albums } from '../helpers/schema';

export const schema = z.object({});

export type InputType = z.infer<typeof schema>;

export type AlbumWithCreator = Selectable<Albums> & {
  creatorDisplayName: string;
  creatorAvatarUrl: string | null;
  imageCount: number;
  previewImageUrl: string | null;
};

export type OutputType = {
  albums: AlbumWithCreator[];
};

export const getAlbums = async (
body: InputType = {},
init?: RequestInit)
: Promise<OutputType> => {
  const result = await fetch(`/_api/albums`, {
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