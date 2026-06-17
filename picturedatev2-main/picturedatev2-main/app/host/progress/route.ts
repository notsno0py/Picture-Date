import { getProgress } from "@/actions";

export async function GET(req: Request) {
  const res = await getProgress();
  return new Response(res.toString());
}
