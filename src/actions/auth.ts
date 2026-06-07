"use server";

import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { registerSchema } from "@/lib/validations";
import { slugify } from "@/lib/utils";
import { logger } from "@/lib/logger";

export async function registerUser(data: {
  name: string;
  email: string;
  password: string;
  organizationName: string;
}) {
  try {
    const validated = registerSchema.parse(data);

    const existing = await prisma.user.findUnique({
      where: { email: validated.email },
    });
    if (existing) {
      return { error: "Email already registered" };
    }

    const hashedPassword = await bcrypt.hash(validated.password, 12);
    const slug = slugify(validated.organizationName) + "-" + Date.now().toString(36);

    const organization = await prisma.organization.create({
      data: {
        name: validated.organizationName,
        slug,
        users: {
          create: {
            name: validated.name,
            email: validated.email,
            password: hashedPassword,
            role: "AGENCY_OWNER",
          },
        },
        subscription: { create: {} },
        agencyProfile: { create: {} },
      },
      include: { users: true },
    });

    const user = organization.users[0];
    await prisma.user.update({
      where: { id: user.id },
      data: { organizationId: organization.id },
    });

    logger.info("User registered", { userId: user.id, organizationId: organization.id });
    return { success: true };
  } catch (error) {
    logger.error("Registration failed", { error });
    return { error: "Registration failed. Please try again." };
  }
}
