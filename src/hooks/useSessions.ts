import { useLocalStorage } from "./useLocalStorage";
import z from "zod";

const dateKeySchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date key (expected YYYY-MM-DD)");
export const sessionsSchema = z.record(
  dateKeySchema,
  z.array(
    z.object({
      datetime: z.string(),
      countdown: z.object({
        hours: z.number(),
        minutes: z.number(),
        seconds: z.number(),
      }),
    })
  )
);

export const useSessions = () => {
  const [sessions, setSessions] = useLocalStorage("sessionsCount", sessionsSchema, {});
  const today = new Date().toISOString().split("T")[0];
  const todaySessions = sessions[today] ?? [];

  const addSession = (timer: { hours: number; minutes: number; seconds: number }) => {
    setSessions({
      ...sessions,
      [today]: [...todaySessions, { datetime: new Date().toISOString(), countdown: timer }],
    });
  };

  return {
    addSession,
    todaySessions,
  };
};
