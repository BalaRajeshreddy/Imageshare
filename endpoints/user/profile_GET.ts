import { db } from "../../helpers/db";
import { getServerUserSession } from "../../helpers/getServerUserSession";
import { NotAuthenticatedError } from "../../helpers/getSetServerSession";
import { OutputType } from "./profile_GET.schema";
import superjson from "superjson";

export async function handle(request: Request) {
  try {
    const { user } = await getServerUserSession(request);

    const albumsCreatedPromise = db
      .selectFrom("albums")
      .select((eb) => eb.fn.countAll<string>().as("count"))
      .where("createdByUserId", "=", user.id)
      .executeTakeFirstOrThrow();

    const imagesUploadedPromise = db
      .selectFrom("images")
      .select((eb) => eb.fn.countAll<string>().as("count"))
      .where("uploadedByUserId", "=", user.id)
      .executeTakeFirstOrThrow();

    const [albumsResult, imagesResult] = await Promise.all([
      albumsCreatedPromise,
      imagesUploadedPromise,
    ]);

    const albumsCreated = parseInt(albumsResult.count, 10);
    const imagesUploaded = parseInt(imagesResult.count, 10);

    const response: OutputType = {
      user: {
        ...user,
        albumsCreated,
        imagesUploaded,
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
    console.error("Error fetching user profile:", error);
    const errorMessage =
      error instanceof Error ? error.message : "An unknown error occurred";
    return new Response(superjson.stringify({ error: errorMessage }), {
      status: 500,
    });
  }
}