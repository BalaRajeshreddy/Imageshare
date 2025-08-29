import { db } from '../../helpers/db';
import { getServerUserSession } from '../../helpers/getServerUserSession';
import { schema, InputType, OutputType } from "./delete_POST.schema";
import superjson from "superjson";

export async function handle(request: Request): Promise<Response> {
  try {
    const { user } = await getServerUserSession(request);
    const json = superjson.parse<InputType>(await request.text());
    const input = schema.parse(json);

    const image = await db.
    selectFrom("images").
    select(["id", "uploadedByUserId"]).
    where("id", "=", input.imageId).
    executeTakeFirst();

    if (!image) {
      return new Response(superjson.stringify({ error: "Image not found." }), {
        status: 404
      });
    }

    if (image.uploadedByUserId !== user.id && user.role !== "admin") {
      return new Response(
        superjson.stringify({
          error: "You are not authorized to delete this image."
        }),
        { status: 403 }
      );
    }

    const { numDeletedRows } = await db.
    deleteFrom("images").
    where("id", "=", input.imageId).
    executeTakeFirst();

    if (Number(numDeletedRows) === 0) {
      return new Response(superjson.stringify({ error: "Image not found." }), {
        status: 404
      });
    }

    const output: OutputType = {
      success: true,
      message: "Image deleted successfully."
    };

    return new Response(superjson.stringify(output), {
      headers: { "Content-Type": "application/json" }
    });
  } catch (error) {
    console.error("Error deleting image:", error);
    const errorMessage =
    error instanceof Error ? error.message : "An unknown error occurred";
    return new Response(superjson.stringify({ error: errorMessage }), {
      status: error instanceof Error ? 400 : 500
    });
  }
}