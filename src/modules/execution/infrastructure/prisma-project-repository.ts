import "server-only";
import os from "node:os";
import type { ProjectSummaryDto } from "@/modules/execution/presentation/project-schemas";
import { prisma } from "@/shared/database/prisma";

/* - Repositório de Projetos (Prisma) - */

export async function listProjectsForUser(userId: string): Promise<ProjectSummaryDto[]> {
  const deviceName = os.hostname() || "windows-local";

  const projects = await prisma.project.findMany({
    where: { ownerId: userId },
    orderBy: { updatedAt: "desc" },
    take: 50,
    select: {
      id: true,
      name: true,
      updatedAt: true,
      locations: {
        where: { device: { userId, name: deviceName } },
        take: 1,
        select: { path: true },
      },
    },
  });

  return projects.map((project) => ({
    id: project.id,
    name: project.name,
    path: project.locations[0]?.path ?? null,
    updatedAt: project.updatedAt.toISOString(),
  }));
}

export async function createProjectForUser(input: {
  readonly userId: string;
  readonly name: string;
  readonly path: string;
}): Promise<ProjectSummaryDto> {
  const deviceName = os.hostname() || "windows-local";

  let device = await prisma.device.findFirst({
    where: { userId: input.userId, name: deviceName },
    select: { id: true },
  });

  if (!device) {
    device = await prisma.device.create({
      data: { userId: input.userId, name: deviceName },
      select: { id: true },
    });
  }

  const created = await prisma.project.create({
    data: {
      ownerId: input.userId,
      name: input.name,
      locations: {
        create: {
          deviceId: device.id,
          path: input.path,
          lastOpenedAt: new Date(),
        },
      },
    },
    select: {
      id: true,
      name: true,
      updatedAt: true,
    },
  });

  return {
    id: created.id,
    name: created.name,
    path: input.path,
    updatedAt: created.updatedAt.toISOString(),
  };
}
