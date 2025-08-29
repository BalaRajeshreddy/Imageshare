import { z } from "zod";
import superjson from "superjson";
import { User } from "../../helpers/User";

export const schema = z
  .object({
    displayName: z
      .string()
      .min(3, "Display name must be at least 3 characters long.")
      .optional(),
    avatarUrl: z
      .string()
      .url("Please enter a valid URL for the avatar.")
      .nullable()
      .optional(),
  })
  .refine(
    (data) => data.displayName !== undefined || data.avatarUrl !== undefined,
    {
      message: "At least one field (displayName or avatarUrl) must be provided",
    }
  );

export type InputType = z.infer<typeof schema>;

export type OutputType =
  | {
      user: User;
    }
  | {
      error: string;
    };

export const postProfile = async (
  body: InputType,
  init?: RequestInit
): Promise<OutputType> => {
  const validatedInput = schema.parse(body);
  const result = await fetch(`/_api/user/profile`, {
    method: "POST",
    body: superjson.stringify(validatedInput),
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