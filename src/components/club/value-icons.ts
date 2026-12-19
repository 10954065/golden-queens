import { BookOpen, HeartHandshake, Sprout, Users, type LucideIcon } from "lucide-react";
import type { ClubValue } from "@/config/site";

/** One icon per club value, shared so every page depicts a value the same way. */
export const valueIcons: Record<ClubValue["key"], LucideIcon> = {
  development: Sprout,
  education: BookOpen,
  welfare: HeartHandshake,
  unity: Users,
};
