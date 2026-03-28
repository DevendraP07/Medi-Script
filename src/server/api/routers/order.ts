import { TRPCError } from "@trpc/server";
import { and, desc, eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "@/server/api/trpc";
import { notification, order, prescription } from "@/server/db/schema";

export const orderRouter = createTRPCRouter({
	// ── Patient: get my orders ──
	getMyOrders: protectedProcedure
		.input(z.object({ status: z.string().optional() }).optional())
		.query(async ({ ctx, input }) => {
			const orders = await ctx.db.query.order.findMany({
				where: eq(order.patientId, ctx.session.user.id),
				with: {
					prescription: { columns: { id: true, fileName: true, status: true } },
					pharmacist: { columns: { id: true, name: true } },
				},
				orderBy: [desc(order.createdAt)],
			});
			if (input?.status) return orders.filter((o) => o.status === input.status);
			return orders;
		}),

	// ── Patient / Pharmacist / Admin: get order by id ──
	getById: protectedProcedure
		.input(z.object({ id: z.string() }))
		.query(async ({ ctx, input }) => {
			const o = await ctx.db.query.order.findFirst({
				where: eq(order.id, input.id),
				with: {
					prescription: true,
					patient: {
						columns: { id: true, name: true, email: true, phone: true },
					},
					pharmacist: { columns: { id: true, name: true } },
				},
			});
			if (!o) throw new TRPCError({ code: "NOT_FOUND" });
			return o;
		}),

	// ── Pharmacist / Admin: get all orders ──
	getAll: protectedProcedure
		.input(z.object({ status: z.string().optional() }).optional())
		.query(async ({ ctx, input }) => {
			const orders = await ctx.db.query.order.findMany({
				with: {
					patient: {
						columns: { id: true, name: true, email: true, phone: true },
					},
					prescription: { columns: { id: true, fileName: true, status: true } },
					pharmacist: { columns: { id: true, name: true } },
				},
				orderBy: [desc(order.createdAt)],
			});
			if (input?.status) return orders.filter((o) => o.status === input.status);
			return orders;
		}),

	// ── Patient: place order ──
	place: protectedProcedure
		.input(
			z.object({
				prescriptionId: z.string(),
				deliveryAddress: z.string().min(5),
				medicines: z.string().min(1), // JSON string
				paymentMethod: z.enum(["cod", "online"]),
				notes: z.string().optional(),
				totalAmount: z.number().positive().optional(),
			}),
		)
		.mutation(async ({ ctx, input }) => {
			// ts-expect-error — additionalFields
			if ((ctx.session.user.role as string) !== "patient") {
				throw new TRPCError({ code: "FORBIDDEN" });
			}
			const rx = await ctx.db.query.prescription.findFirst({
				where: eq(prescription.id, input.prescriptionId),
			});
			if (!rx) throw new TRPCError({ code: "NOT_FOUND" });
			if (rx.status !== "approved") {
				throw new TRPCError({
					code: "BAD_REQUEST",
					message: "Prescription must be approved before ordering",
				});
			}
			if (rx.patientId !== ctx.session.user.id) {
				throw new TRPCError({ code: "FORBIDDEN" });
			}

			const orderId = nanoid();
			const orderRef = `ORD-${Date.now()}`;

			await ctx.db.insert(order).values({
				id: orderId,
				orderRef,
				patientId: ctx.session.user.id,
				prescriptionId: input.prescriptionId,
				deliveryAddress: input.deliveryAddress,
				medicines: input.medicines,
				paymentMethod: input.paymentMethod,
				totalAmount: input.totalAmount?.toFixed(2) ?? null,
				notes: input.notes ?? null,
			});

			await ctx.db.insert(notification).values({
				id: nanoid(),
				userId: ctx.session.user.id,
				type: "order",
				title: "Order Placed",
				message: `Your order ${orderRef} has been placed successfully and is pending pharmacist review.`,
				entityId: orderId,
			});

			return { orderId, orderRef };
		}),

	// ── Patient: cancel order ──
	cancel: protectedProcedure
		.input(z.object({ id: z.string(), cancelReason: z.string().optional() }))
		.mutation(async ({ ctx, input }) => {
			const o = await ctx.db.query.order.findFirst({
				where: and(
					eq(order.id, input.id),
					eq(order.patientId, ctx.session.user.id),
				),
			});
			if (!o) throw new TRPCError({ code: "NOT_FOUND" });
			if (!["pending", "approved"].includes(o.status)) {
				throw new TRPCError({
					code: "BAD_REQUEST",
					message: "Order cannot be cancelled at this stage",
				});
			}
			await ctx.db
				.update(order)
				.set({
					status: "cancelled",
					cancelReason: input.cancelReason ?? null,
					updatedAt: new Date(),
				})
				.where(eq(order.id, input.id));
		}),

	// ── Pharmacist: update order status ──
	updateStatus: protectedProcedure
		.input(
			z.object({
				id: z.string(),
				status: z.enum(["approved", "processing", "ready", "delivered"]),
			}),
		)
		.mutation(async ({ ctx, input }) => {
			// ts-expect-error — additionalFields
			const role = ctx.session.user.role as string;
			if (role !== "pharmacist" && role !== "admin") {
				throw new TRPCError({ code: "FORBIDDEN" });
			}
			const o = await ctx.db.query.order.findFirst({
				where: eq(order.id, input.id),
			});
			if (!o) throw new TRPCError({ code: "NOT_FOUND" });

			await ctx.db
				.update(order)
				.set({
					status: input.status,
					pharmacistId: ctx.session.user.id,
					processedAt:
						input.status === "processing" ? new Date() : o.processedAt,
					deliveredAt:
						input.status === "delivered" ? new Date() : o.deliveredAt,
					updatedAt: new Date(),
				})
				.where(eq(order.id, input.id));

			const statusMessages: Record<string, string> = {
				approved: "Your order has been approved by the pharmacist.",
				processing: "Your order is being processed.",
				ready: "Your order is ready for delivery.",
				delivered: "Your order has been delivered successfully.",
			};

			await ctx.db.insert(notification).values({
				id: nanoid(),
				userId: o.patientId,
				type: "order",
				title: `Order ${input.status.charAt(0).toUpperCase() + input.status.slice(1)}`,
				message:
					statusMessages[input.status] ?? "Your order status has been updated.",
				entityId: o.id,
			});
		}),
});
