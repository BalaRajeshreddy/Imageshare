import { db } from "../../helpers/db";
import { getServerUserSession } from "../../helpers/getServerUserSession";
import { NotAuthenticatedError } from "../../helpers/getSetServerSession";
import { schema, OutputType } from "./profile_POST.schema";
import superjson from "superjson";
import { Selectable } from "kysely";
import { Users } from "../../helpers/schema";

export async function handle(request: Request) {
  try {
    const { user } = await getServerUserSession(request);
    const json = superjson.parse(await request.text());
    const validatedInput = schema.parse(json);

    if (
      Object.keys(validatedInput).length === 0 ||
      (validatedInput.displayName === undefined &&
        validatedInput.avatarUrl === undefined)
    ) {
      return new Response(
        superjson.stringify({ error: "No fields to update provided." }),
        { status: 400 }
      );
    }

    const updateData: { displayName?: string; avatarUrl?: string | null } = {};
    if (validatedInput.displayName) {
      updateData.displayName = validatedInput.displayName;
    }
    if (validatedInput.avatarUrl !== undefined) {
      updateData.avatarUrl = validatedInput.avatarUrl;
    }

    const result = await db
      .updateTable("users")
      .set(updateData)
      .where("id", "=", user.id)
      .returningAll()
      .executeTakeFirst();

    if (!result) {
      return new Response(
        superjson.stringify({ error: "Failed to update user profile." }),
        { status: 500 }
      );
    }

    const updatedUser: Selectable<Users> = result;

    const response: OutputType = {
      user: {
        id: updatedUser.id,
        displayName: updatedUser.displayName,
        email: updatedUser.email,
        avatarUrl: updatedUser.avatarUrl,
        role: updatedUser.role,
      },
    };

    return new Response(superjson.stringify(response), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    if (error instanceof NotAuthenticatedError) {
      return new Response(
        superjson.stringify({ error: "User not authenticated" }),
        { status: 401 }
      );
    }
    console.error("Error updating user profile:", error);
    const errorMessage =
      error instanceof Error ? error.message : "An unknown error occurred";
    return new Response(superjson.stringify({ error: errorMessage }), {
      status: 500,
    });
  }
}