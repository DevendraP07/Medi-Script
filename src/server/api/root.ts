import { adminRouter } from "@/server/api/routers/admin";
import { notificationRouter } from "@/server/api/routers/notification";
import { orderRouter } from "@/server/api/routers/order";
import { prescriptionRouter } from "@/server/api/routers/prescription";
import { profileRouter } from "@/server/api/routers/profile";
import { createCallerFactory, createTRPCRouter } from "@/server/api/trpc";

export const appRouter = createTRPCRouter({
	prescription: prescriptionRouter,
	order: orderRouter,
	notification: notificationRouter,
	profile: profileRouter,
	admin: adminRouter,
});

export type AppRouter = typeof appRouter;
export const createCaller = createCallerFactory(appRouter);
