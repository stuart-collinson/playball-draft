import { z } from "zod"

const playerParamSchema = z.string().pipe(z.coerce.number().int().positive())

export const parsePlayerParam = (value: unknown): number | null => {
  const parsed = playerParamSchema.safeParse(value)
  return parsed.success ? parsed.data : null
}
