import { db } from '../../helpers/db';
import { getServerUserSession } from '../../helpers/getServerUserSession';
import { schema, InputType, OutputType } from "./delete_POST.schema";
import superjson from "superjson";

export async function handle(request: Request): Promise<Response> {
  try {
    const { user } = await getServerUserSession(request);
    const json = superjson.parse<InputType>(await request.text());
    const input = schema.parse(json);

    const album = await db.
    selectFrom("albums").
    select(["id", "createdByUserId"]).
    where("id", "=", input.albumId).
    executeTakeFirst();

    if (!album) {
      return new Response(superjson.stringify({ error: "Album not found." }), {
        status: 404
      });
    }

    if (album.createdByUserId !== user.id && user.role !== "admin") {
      return new Response(
        superjson.stringify({
          error: "You are not authorized to delete this album."
        }),
        { status: 403 }
      );
    }

    // First delete associated images
    await db.deleteFrom("images").where("albumId", "=", input.albumId).execute();

    // Then delete the album
    const { numDeletedRows } = await db.
    deleteFrom("albums").
    where("id", "=", input.albumId).
    executeTakeFirst();

    if (Number(numDeletedRows) === 0) {
      // This case might happen in a race condition, but good to handle.
      return new Response(superjson.stringify({ error: "Album not found." }), {
        status: 404
      });
    }

    const output: OutputType = {
      success: true,
      message: "Album and all its images deleted successfully."
    };

    return new Response(superjson.stringify(output), {
      headers: { "Content-Type": "application/json" }
    });
  } catch (error) {
    console.error("Error deleting album:", error);
    const errorMessage =
    error instanceof Error ? error.message : "An unknown error occurred";
    return new Response(superjson.stringify({ error: errorMessage }), {
      status: error instanceof Error ? 400 : 500
    });
  }
}