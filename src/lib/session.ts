import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { auth } from "./auth";
import { prisma } from "./prisma";
import { effectiveTier, type TierName } from "./tier";

export type ViewerUser = {
  id: string;
  email: string;
  name: string | null;
  role: "USER" | "ADMIN";
  vipExpiresAt: Date | null;
  vvipExpiresAt: Date | null;
  createdAt: Date;
};

export type Viewer = {
  user: ViewerUser | null;
  tier: TierName;
};

/** Fresh user + tier from the database. Never trust tier data cached in the JWT. */
export const getViewer = cache(async (): Promise<Viewer> => {
  const session = await auth();
  if (!session?.user?.id) return { user: null, tier: "FREE" };

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      vipExpiresAt: true,
      vvipExpiresAt: true,
      createdAt: true,
    },
  });
  if (!user) return { user: null, tier: "FREE" };

  return { user, tier: effectiveTier(user) };
});

export async function requireViewer(nextPath = "/dashboard") {
  const viewer = await getViewer();
  if (!viewer.user) redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  return { user: viewer.user, tier: viewer.tier };
}

export async function requireAdmin() {
  const viewer = await requireViewer("/admin");
  if (viewer.user.role !== "ADMIN") redirect("/");
  return viewer;
}