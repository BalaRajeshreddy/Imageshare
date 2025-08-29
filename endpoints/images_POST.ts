import { db } from '../helpers/db';
import { getServerUserSession } from '../helpers/getServerUserSession';
import { schema, InputType, OutputType } from "./images_POST.schema";
import superjson from "superjson";

export async function handle(request: Request): Promise<Response> {
  try {
    const { user } = await getServerUserSession(request);
    const json = superjson.parse<InputType>(await request.text());
    const input = schema.parse(json);

    // Verify album exists
    const album = await db.
    selectFrom("albums").
    select("id").
    where("id", "=", input.albumId).
    executeTakeFirst();

    if (!album) {
      return new Response(superjson.stringify({ error: "Album not found." }), {
        status: 404
      });
    }

    const [newImage] = await db.
    insertInto("images").
    values({
      albumId: input.albumId,
      filename: input.filename,
      contentType: input.contentType,
      imageData: input.imageData, // Storing base64 string directly
      uploadedByUserId: user.id
    }).
    returningAll().
    execute();

    const output: OutputType = { image: newImage };

    return new Response(superjson.stringify(output), {
      status: 201,
      headers: { "Content-Type": "application/json" }
    });
  } catch (error) {
    console.error("Error uploading image:", error);
    const errorMessage =
    error instanceof Error ? error.message : "An unknown error occurred";
    return new Response(superjson.stringify({ error: errorMessage }), {
      status: error instanceof Error ? 400 : 500
    });
  }
}