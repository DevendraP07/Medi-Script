import { relations } from "drizzle-orm";
import {
	boolean,
	index,
	numeric,
	pgEnum,
	pgTable,
	text,
	timestamp,
} from "drizzle-orm/pg-core";

// ─────────────────────────────────────────────
// ENUMS
// ─────────────────────────────────────────────
export const userRoleEnum = pgEnum("user_role", [
	"patient",
	"pharmacist",
	"admin",
]);

export const prescriptionStatusEnum = pgEnum("prescription_status", [
	"pending",
	"approved",
	"rejected",
]);

export const orderStatusEnum = pgEnum("order_status", [
	"pending",
	"approved",
	"processing",
	"ready",
	"delivered",
	"cancelled",
]);

export const paymentMethodEnum = pgEnum("payment_method", ["cod", "online"]);

export const paymentStatusEnum = pgEnum("payment_status", [
	"pending",
	"paid",
	"failed",
	"refunded",
]);

export const notificationTypeEnum = pgEnum("notification_type", [
	"prescription",
	"order",
	"system",
]);

// ─────────────────────────────────────────────
// BETTER AUTH TABLES (DO NOT RENAME COLUMNS)
// ─────────────────────────────────────────────
export const user = pgTable("user", {
	id: text("id").primaryKey(),
	name: text("name").notNull(),
	email: text("email").notNull().unique(),
	emailVerified: boolean("email_verified")
		.$defaultFn(() => false)
		.notNull(),
	image: text("image"),
	createdAt: timestamp("created_at")
		.$defaultFn(() => new Date())
		.notNull(),
	updatedAt: timestamp("updated_at")
		.$defaultFn(() => new Date())
		.notNull(),
	// Additional fields
	role: userRoleEnum("role").default("patient").notNull(),
	phone: text("phone"),
	address: text("address"),
	licenseNumber: text("license_number"),
	isActive: boolean("is_active")
		.$defaultFn(() => true)
		.notNull(),
	deletedAt: timestamp("deleted_at"),
});

export const session = pgTable("session", {
	id: text("id").primaryKey(),
	expiresAt: timestamp("expires_at").notNull(),
	token: text("token").notNull().unique(),
	createdAt: timestamp("created_at").notNull(),
	updatedAt: timestamp("updated_at").notNull(),
	ipAddress: text("ip_address"),
	userAgent: text("user_agent"),
	userId: text("user_id")
		.notNull()
		.references(() => user.id, { onDelete: "cascade" }),
});

export const account = pgTable("account", {
	id: text("id").primaryKey(),
	accountId: text("account_id").notNull(),
	providerId: text("provider_id").notNull(),
	userId: text("user_id")
		.notNull()
		.references(() => user.id, { onDelete: "cascade" }),
	accessToken: text("access_token"),
	refreshToken: text("refresh_token"),
	idToken: text("id_token"),
	accessTokenExpiresAt: timestamp("access_token_expires_at"),
	refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
	scope: text("scope"),
	password: text("password"),
	createdAt: timestamp("created_at").notNull(),
	updatedAt: timestamp("updated_at").notNull(),
});

export const verification = pgTable("verification", {
	id: text("id").primaryKey(),
	identifier: text("identifier").notNull(),
	value: text("value").notNull(),
	expiresAt: timestamp("expires_at").notNull(),
	createdAt: timestamp("created_at").$defaultFn(() => new Date()),
	updatedAt: timestamp("updated_at").$defaultFn(() => new Date()),
});

// ─────────────────────────────────────────────
// PRESCRIPTIONS
// ─────────────────────────────────────────────
export const prescription = pgTable(
	"prescription",
	{
		id: text("id").primaryKey(),
		patientId: text("patient_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		pharmacistId: text("pharmacist_id").references(() => user.id, {
			onDelete: "set null",
		}),
		fileData: text("file_data").notNull(), // base64
		fileName: text("file_name").notNull(),
		fileType: text("file_type").notNull(), // image/jpeg, image/png, application/pdf
		doctorName: text("doctor_name"),
		notes: text("notes"),
		status: prescriptionStatusEnum("status").notNull().default("pending"),
		rejectionReason: text("rejection_reason"),
		reviewedAt: timestamp("reviewed_at"),
		createdAt: timestamp("created_at")
			.$defaultFn(() => new Date())
			.notNull(),
		updatedAt: timestamp("updated_at")
			.$defaultFn(() => new Date())
			.notNull(),
		deletedAt: timestamp("deleted_at"),
	},
	(t) => [
		index("rx_patient_idx").on(t.patientId),
		index("rx_status_idx").on(t.status),
		index("rx_pharmacist_idx").on(t.pharmacistId),
	],
);

// ─────────────────────────────────────────────
// ORDERS
// ─────────────────────────────────────────────
export const order = pgTable(
	"order",
	{
		id: text("id").primaryKey(),
		orderRef: text("order_ref").notNull().unique(),
		patientId: text("patient_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		pharmacistId: text("pharmacist_id").references(() => user.id, {
			onDelete: "set null",
		}),
		prescriptionId: text("prescription_id")
			.notNull()
			.references(() => prescription.id, { onDelete: "restrict" }),
		deliveryAddress: text("delivery_address").notNull(),
		medicines: text("medicines").notNull(), // JSON string of medicine list
		totalAmount: numeric("total_amount", { precision: 10, scale: 2 }),
		paymentMethod: paymentMethodEnum("payment_method").notNull().default("cod"),
		paymentStatus: paymentStatusEnum("payment_status")
			.notNull()
			.default("pending"),
		status: orderStatusEnum("status").notNull().default("pending"),
		notes: text("notes"),
		cancelReason: text("cancel_reason"),
		processedAt: timestamp("processed_at"),
		deliveredAt: timestamp("delivered_at"),
		createdAt: timestamp("created_at")
			.$defaultFn(() => new Date())
			.notNull(),
		updatedAt: timestamp("updated_at")
			.$defaultFn(() => new Date())
			.notNull(),
	},
	(t) => [
		index("order_patient_idx").on(t.patientId),
		index("order_status_idx").on(t.status),
		index("order_ref_idx").on(t.orderRef),
		index("order_rx_idx").on(t.prescriptionId),
	],
);

// ─────────────────────────────────────────────
// NOTIFICATIONS
// ─────────────────────────────────────────────
export const notification = pgTable(
	"notification",
	{
		id: text("id").primaryKey(),
		userId: text("user_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		type: notificationTypeEnum("type").notNull().default("system"),
		title: text("title").notNull(),
		message: text("message").notNull(),
		entityId: text("entity_id"),
		isRead: boolean("is_read")
			.$defaultFn(() => false)
			.notNull(),
		createdAt: timestamp("created_at")
			.$defaultFn(() => new Date())
			.notNull(),
		readAt: timestamp("read_at"),
	},
	(t) => [
		index("notif_user_idx").on(t.userId),
		index("notif_read_idx").on(t.userId, t.isRead),
	],
);

// ─────────────────────────────────────────────
// RELATIONS
// ─────────────────────────────────────────────
export const userRelations = relations(user, ({ many }) => ({
	sessions: many(session),
	accounts: many(account),
	prescriptions: many(prescription, { relationName: "patientPrescriptions" }),
	reviewedPrescriptions: many(prescription, {
		relationName: "pharmacistPrescriptions",
	}),
	orders: many(order, { relationName: "patientOrders" }),
	processedOrders: many(order, { relationName: "pharmacistOrders" }),
	notifications: many(notification),
}));

export const sessionRelations = relations(session, ({ one }) => ({
	user: one(user, { fields: [session.userId], references: [user.id] }),
}));

export const accountRelations = relations(account, ({ one }) => ({
	user: one(user, { fields: [account.userId], references: [user.id] }),
}));

export const prescriptionRelations = relations(
	prescription,
	({ one, many }) => ({
		patient: one(user, {
			fields: [prescription.patientId],
			references: [user.id],
			relationName: "patientPrescriptions",
		}),
		pharmacist: one(user, {
			fields: [prescription.pharmacistId],
			references: [user.id],
			relationName: "pharmacistPrescriptions",
		}),
		orders: many(order),
	}),
);

export const orderRelations = relations(order, ({ one }) => ({
	patient: one(user, {
		fields: [order.patientId],
		references: [user.id],
		relationName: "patientOrders",
	}),
	pharmacist: one(user, {
		fields: [order.pharmacistId],
		references: [user.id],
		relationName: "pharmacistOrders",
	}),
	prescription: one(prescription, {
		fields: [order.prescriptionId],
		references: [prescription.id],
	}),
}));

export const notificationRelations = relations(notification, ({ one }) => ({
	user: one(user, { fields: [notification.userId], references: [user.id] }),
}));
