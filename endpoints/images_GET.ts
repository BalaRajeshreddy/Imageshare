import { db } from '../helpers/db';
import { getServerUserSession } from '../helpers/getServerUserSession';
import { schema, InputType, OutputType } from "./images_GET.schema";
import superjson from "superjson";
import { URL } from "url";

export async function handle(request: Request) {
  try {
    await getServerUserSession(request);

    const url = new URL(request.url, `http://${request.headers.get("host")}`);
    const albumId = url.searchParams.get("albumId");

    const input: InputType = schema.parse({
      albumId: albumId ? parseInt(albumId, 10) : undefined
    });

    const images = await db
      .selectFrom("images")
      .innerJoin("users", "images.uploadedByUserId", "users.id")
      .select([
        "images.id",
        "images.albumId", 
        "images.filename",
        "images.contentType",
        "images.imageData",
        "images.uploadedByUserId",
        "images.createdAt",
        "users.displayName as uploaderDisplayName",
        "users.avatarUrl as uploaderAvatarUrl"
      ])
      .where("images.albumId", "=", input.albumId)
      .orderBy("images.createdAt", "desc")
      .execute();

    const output: OutputType = { images };

    return new Response(superjson.stringify(output), {
      headers: { "Content-Type": "application/json" }
    });
  } catch (error) {
    console.error("Error fetching images:", error);
    const errorMessage =
    error instanceof Error ? error.message : "An unknown error occurred";
    return new Response(superjson.stringify({ error: errorMessage }), {
      status: error instanceof Error ? 400 : 500
    });
  }
}