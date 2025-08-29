import { db } from '../helpers/db';
import { getServerUserSession } from '../helpers/getServerUserSession';
import { schema, InputType, OutputType } from "./albums_POST.schema";
import superjson from "superjson";
import { Selectable } from "kysely";
import { Albums } from '../helpers/schema';

export async function handle(request: Request): Promise<Response> {
  try {
    const { user } = await getServerUserSession(request);
    const json = superjson.parse<InputType>(await request.text());
    const input = schema.parse(json);

    const [newAlbum] = await db.
    insertInto("albums").
    values({
      name: input.name,
      description: input.description,
      createdByUserId: user.id
    }).
    returningAll().
    execute();

    const output: OutputType = { album: newAlbum };

    return new Response(superjson.stringify(output), {
      status: 201,
      headers: { "Content-Type": "application/json" }
    });
  } catch (error) {
    console.error("Error creating album:", error);
    const errorMessage =
    error instanceof Error ? error.message : "An unknown error occurred";
    return new Response(superjson.stringify({ error: errorMessage }), {
      status: error instanceof Error ? 400 : 500
    });
  }
}