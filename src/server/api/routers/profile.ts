import { eq } from "drizzle-orm";
import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "@/server/api/trpc";
import { user } from "@/server/db/schema";

export const profileRouter = createTRPCRouter({
	getMe: protectedProcedure.query(async ({ ctx }) => {
		return ctx.db.query.user.findFirst({
			where: eq(user.id, ctx.session.user.id),
			columns: {
				id: true,
				name: true,
				email: true,
				phone: true,
				address: true,
				role: true,
				licenseNumber: true,
				isActive: true,
				createdAt: true,
			},
		});
	}),

	update: protectedProcedure
		.input(
			z.object({
				name: z.string().min(1).optional(),
				phone: z.string().optional(),
				address: z.string().optional(),
				licenseNumber: z.string().optional(),
			}),
		)
		.mutation(async ({ ctx, input }) => {
			await ctx.db
				.update(user)
				.set({
					name: input.name,
					phone: input.phone ?? null,
					address: input.address ?? null,
					licenseNumber: input.licenseNumber ?? null,
					updatedAt: new Date(),
				})
				.where(eq(user.id, ctx.session.user.id));
		}),
});
