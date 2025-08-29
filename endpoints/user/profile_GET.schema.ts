import { z } from "zod";
import superjson from "superjson";
import { User } from "../../helpers/User";

export const schema = z.object({});

export type InputType = z.infer<typeof schema>;

export type UserProfile = User & {
  albumsCreated: number;
  imagesUploaded: number;
};

export type OutputType =
  | {
      user: UserProfile;
    }
  | {
      error: string;
    };

export const getProfile = async (
  body: InputType = {},
  init?: RequestInit
): Promise<OutputType> => {
  const result = await fetch(`/_api/user/profile`, {
    method: "GET",
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  if (!result.ok) {
    try {
      const errorObject = superjson.parse(await result.text());
            if ((errorObject as any)?.error) {
        throw new Error((errorObject as any).error);
      }
    } catch (e) {
      // Ignore if parsing fails, throw generic error
    }
    throw new Error(`Request failed with status ${result.status}`);
  }

  return superjson.parse<OutputType>(await result.text());
};