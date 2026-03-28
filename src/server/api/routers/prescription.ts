import { TRPCError } from "@trpc/server";
import { and, desc, eq, isNull } from "drizzle-orm";
import { nanoid } from "nanoid";
import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "@/server/api/trpc";
import { notification, prescription } from "@/server/db/schema";

export const prescriptionRouter = createTRPCRouter({
	// ── Patient: get my prescriptions ──
	getMyPrescriptions: protectedProcedure
		.input(z.object({ status: z.string().optional() }).optional())
		.query(async ({ ctx, input }) => {
			const items = await ctx.db.query.prescription.findMany({
				where: and(
					eq(prescription.patientId, ctx.session.user.id),
					isNull(prescription.deletedAt),
				),
				with: {
					pharmacist: { columns: { id: true, name: true } },
				},
				orderBy: [desc(prescription.createdAt)],
			});
			if (input?.status) return items.filter((p) => p.status === input.status);
			return items;
		}),

	// ── Patient: upload prescription ──
	upload: protectedProcedure
		.input(
			z.object({
				fileData: z.string().min(1),
				fileName: z.string().min(1),
				fileType: z.string().min(1),
				doctorName: z.string().optional(),
				notes: z.string().optional(),
			}),
		)
		.mutation(async ({ ctx, input }) => {
			// ts-expect-error — additionalFields
			if ((ctx.session.user.role as string) !== "patient") {
				throw new TRPCError({ code: "FORBIDDEN" });
			}
			const id = nanoid();
			await ctx.db.insert(prescription).values({
				id,
				patientId: ctx.session.user.id,
				fileData: input.fileData,
				fileName: input.fileName,
				fileType: input.fileType,
				doctorName: input.doctorName ?? null,
				notes: input.notes ?? null,
			});

			// Notify pharmacists (system notification)
			await ctx.db.insert(notification).values({
				id: nanoid(),
				userId: ctx.session.user.id,
				type: "prescription",
				title: "Prescription Uploaded",
				message: `Your prescription ${input.fileName} has been uploaded and is pending review.`,
				entityId: id,
			});

			return { id };
		}),

	// ── Patient: delete prescription ──
	delete: protectedProcedure
		.input(z.object({ id: z.string() }))
		.mutation(async ({ ctx, input }) => {
			const item = await ctx.db.query.prescription.findFirst({
				where: and(
					eq(prescription.id, input.id),
					eq(prescription.patientId, ctx.session.user.id),
				),
			});
			if (!item) throw new TRPCError({ code: "NOT_FOUND" });
			if (item.status !== "pending") {
				throw new TRPCError({
					code: "BAD_REQUEST",
					message: "Only pending prescriptions can be deleted",
				});
			}
			await ctx.db
				.update(prescription)
				.set({ deletedAt: new Date(), updatedAt: new Date() })
				.where(eq(prescription.id, input.id));
		}),

	// ── Pharmacist: get all pending prescriptions ──
	getAllForReview: protectedProcedure
		.input(z.object({ status: z.string().optional() }).optional())
		.query(async ({ ctx, input }) => {
			const items = await ctx.db.query.prescription.findMany({
				where: isNull(prescription.deletedAt),
				with: {
					patient: {
						columns: { id: true, name: true, email: true, phone: true },
					},
					pharmacist: { columns: { id: true, name: true } },
				},
				orderBy: [desc(prescription.createdAt)],
			});
			if (input?.status) return items.filter((p) => p.status === input.status);
			return items;
		}),

	// ── Pharmacist: get prescription by id ──
	getById: protectedProcedure
		.input(z.object({ id: z.string() }))
		.query(async ({ ctx, input }) => {
			const item = await ctx.db.query.prescription.findFirst({
				where: eq(prescription.id, input.id),
				with: {
					patient: {
						columns: {
							id: true,
							name: true,
							email: true,
							phone: true,
							address: true,
						},
					},
					pharmacist: { columns: { id: true, name: true } },
					orders: true,
				},
			});
			if (!item) throw new TRPCError({ code: "NOT_FOUND" });
			return item;
		}),

	// ── Pharmacist: review prescription ──
	review: protectedProcedure
		.input(
			z.object({
				id: z.string(),
				status: z.enum(["approved", "rejected"]),
				rejectionReason: z.string().optional(),
			}),
		)
		.mutation(async ({ ctx, input }) => {
			// ts-expect-error — additionalFields
			if ((ctx.session.user.role as string) !== "pharmacist") {
				throw new TRPCError({ code: "FORBIDDEN" });
			}
			if (input.status === "rejected" && !input.rejectionReason?.trim()) {
				throw new TRPCError({
					code: "BAD_REQUEST",
					message: "Rejection reason is required",
				});
			}
			const item = await ctx.db.query.prescription.findFirst({
				where: eq(prescription.id, input.id),
			});
			if (!item) throw new TRPCError({ code: "NOT_FOUND" });

			await ctx.db
				.update(prescription)
				.set({
					status: input.status,
					pharmacistId: ctx.session.user.id,
					rejectionReason: input.rejectionReason ?? null,
					reviewedAt: new Date(),
					updatedAt: new Date(),
				})
				.where(eq(prescription.id, input.id));

			// Notify patient
			await ctx.db.insert(notification).values({
				id: nanoid(),
				userId: item.patientId,
				type: "prescription",
				title:
					input.status === "approved"
						? "Prescription Approved"
						: "Prescription Rejected",
				message:
					input.status === "approved"
						? "Your prescription has been approved. You can now place an order."
						: `Your prescription was rejected. Reason: ${input.rejectionReason}`,
				entityId: input.id,
			});
		}),
});
