import { TRPCError } from "@trpc/server";
import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "@/server/api/trpc";
import { user } from "@/server/db/schema";

function requireAdmin(role: string) {
	if (role !== "admin") throw new TRPCError({ code: "FORBIDDEN" });
}

export const adminRouter = createTRPCRouter({
	// ── Get all users ──
	getAllUsers: protectedProcedure.query(async ({ ctx }) => {
		//ts-expect-error — additionalFields
		requireAdmin(ctx.session.user.role as string);
		return ctx.db.query.user.findMany({
			columns: {
				id: true,
				name: true,
				email: true,
				phone: true,
				role: true,
				isActive: true,
				licenseNumber: true,
				createdAt: true,
			},
			orderBy: [desc(user.createdAt)],
		});
	}),

	// ── Toggle user active status ──
	toggleUserStatus: protectedProcedure
		.input(z.object({ userId: z.string(), isActive: z.boolean() }))
		.mutation(async ({ ctx, input }) => {
			//ts-expect-error — additionalFields
			requireAdmin(ctx.session.user.role as string);
			await ctx.db
				.update(user)
				.set({ isActive: input.isActive, updatedAt: new Date() })
				.where(eq(user.id, input.userId));
		}),

	// ── Report stats ──
	getStats: protectedProcedure.query(async ({ ctx }) => {
		//ts-expect-error — additionalFields
		requireAdmin(ctx.session.user.role as string);

		const [allUsers, allPrescriptions, allOrders] = await Promise.all([
			ctx.db.query.user.findMany({
				columns: { id: true, role: true, isActive: true },
			}),
			ctx.db.query.prescription.findMany({
				columns: { id: true, status: true },
			}),
			ctx.db.query.order.findMany({
				columns: { id: true, status: true, totalAmount: true },
			}),
		]);

		const patients = allUsers.filter((u) => u.role === "patient").length;
		const pharmacists = allUsers.filter((u) => u.role === "pharmacist").length;
		const totalRevenue = allOrders
			.filter((o) => o.status === "delivered")
			.reduce((sum, o) => sum + Number(o.totalAmount ?? 0), 0);

		return {
			totalUsers: allUsers.length,
			patients,
			pharmacists,
			activeUsers: allUsers.filter((u) => u.isActive).length,
			totalPrescriptions: allPrescriptions.length,
			pendingPrescriptions: allPrescriptions.filter(
				(p) => p.status === "pending",
			).length,
			approvedPrescriptions: allPrescriptions.filter(
				(p) => p.status === "approved",
			).length,
			rejectedPrescriptions: allPrescriptions.filter(
				(p) => p.status === "rejected",
			).length,
			totalOrders: allOrders.length,
			pendingOrders: allOrders.filter((o) => o.status === "pending").length,
			deliveredOrders: allOrders.filter((o) => o.status === "delivered").length,
			cancelledOrders: allOrders.filter((o) => o.status === "cancelled").length,
			totalRevenue,
		};
	}),
});
