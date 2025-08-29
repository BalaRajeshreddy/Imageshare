import { db } from '../helpers/db';
import { getServerUserSession } from '../helpers/getServerUserSession';
import { schema, OutputType } from "./albums_GET.schema";
import superjson from "superjson";
import { Selectable } from "kysely";
import { Albums, Users } from '../helpers/schema';

export async function handle(request: Request) {
  try {
    await getServerUserSession(request);

    const albumsWithCreators = await db
      .selectFrom("albums")
      .innerJoin("users", "albums.createdByUserId", "users.id")
      .leftJoin("images", "albums.id", "images.albumId")

      .select([
        "albums.id",
        "albums.name", 
        "albums.description",
        "albums.createdAt",
        "albums.createdByUserId",
        "users.displayName as creatorDisplayName",
        "users.avatarUrl as creatorAvatarUrl",
        (eb) => eb
          .selectFrom("images")
          .select("imageData")
          .whereRef("albumId", "=", "albums.id")
          .orderBy("createdAt", "asc")
          .limit(1)
          .as("previewImageUrl"),
        db.fn.count("images.id").as("imageCount")
      ])
      .groupBy([
        "albums.id",
        "albums.name",
        "albums.description", 
        "albums.createdAt",
        "albums.createdByUserId",
        "users.displayName",
        "users.avatarUrl"
      ])
      .orderBy("albums.createdAt", "desc")
      .execute();

    const output: OutputType = {
      albums: albumsWithCreators.map((album) => ({
        ...album,
        // Ensure description is not null for the type
        description: album.description ?? "",
        // Convert imageCount from bigint to number
        imageCount: Number(album.imageCount),
        // Ensure previewImageUrl is included (can be null)
        previewImageUrl: album.previewImageUrl ?? null
      }))
    };

    return new Response(superjson.stringify(output), {
      headers: { "Content-Type": "application/json" }
    });
  } catch (error) {
    console.error("Error fetching albums:", error);
    const errorMessage =
    error instanceof Error ? error.message : "An unknown error occurred";
    return new Response(
      superjson.stringify({ error: errorMessage }),
      { status: 401 } // Use 401 for auth errors, 500 for others
    );
  }
}