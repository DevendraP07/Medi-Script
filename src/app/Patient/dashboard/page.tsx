"use client";
import {
	BellIcon,
	CheckCircleIcon,
	FileTextIcon,
	PackageIcon,
} from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { api, type RouterOutputs } from "@/trpc/react";

type Prescription = RouterOutputs["prescription"]["getMyPrescriptions"][number];
type Order = RouterOutputs["order"]["getMyOrders"][number];

const ORDER_COLORS: Record<string, string> = {
	pending: "bg-yellow-50 text-yellow-700",
	approved: "bg-blue-50 text-blue-700",
	processing: "bg-purple-50 text-purple-700",
	ready: "bg-indigo-50 text-indigo-700",
	delivered: "bg-green-50 text-green-700",
	cancelled: "bg-gray-50 text-gray-600",
};
const RX_COLORS: Record<string, string> = {
	pending: "bg-yellow-50 text-yellow-700",
	approved: "bg-green-50 text-green-700",
	rejected: "bg-red-50 text-red-600",
};

export default function PatientDashboard() {
	const { data: prescriptions, isLoading: rxLoading } =
		api.prescription.getMyPrescriptions.useQuery();
	const { data: orders, isLoading: oLoading } =
		api.order.getMyOrders.useQuery();
	const { data: unread } = api.notification.getUnreadCount.useQuery();

	const activeOrders =
		orders?.filter((o: Order) => !["delivered", "cancelled"].includes(o.status))
			.length ?? 0;
	const delivered =
		orders?.filter((o: Order) => o.status === "delivered").length ?? 0;

	const stats = [
		{
			title: "Prescriptions",
			value: prescriptions?.length ?? 0,
			icon: FileTextIcon,
			href: "/Patient/prescriptions",
			color: "text-[#0f6b4f]",
			bg: "bg-[#0f6b4f]/10",
			loading: rxLoading,
		},
		{
			title: "Active Orders",
			value: activeOrders,
			icon: PackageIcon,
			href: "/Patient/orders",
			color: "text-blue-600",
			bg: "bg-blue-50",
			loading: oLoading,
		},
		{
			title: "Delivered",
			value: delivered,
			icon: CheckCircleIcon,
			href: "/Patient/orders",
			color: "text-green-600",
			bg: "bg-green-50",
			loading: oLoading,
		},
		{
			title: "Notifications",
			value: unread?.count ?? 0,
			icon: BellIcon,
			href: "/Patient/notifications",
			color: "text-amber-600",
			bg: "bg-amber-50",
			loading: false,
		},
	];

	return (
		<div className="w-full space-y-6">
			<div>
				<h1 className="font-bold text-3xl text-[#0f6b4f]">Dashboard</h1>
				<p className="mt-1 text-muted-foreground text-sm">
					Your health overview
				</p>
			</div>
			<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
				{stats.map((stat) => (
					<Link href={stat.href} key={stat.title}>
						<Card className="cursor-pointer border-black/[0.07] bg-white transition hover:-translate-y-0.5 hover:shadow-md">
							<CardContent className="p-5">
								<div className="flex items-center justify-between">
									<div>
										<p className="text-muted-foreground text-sm">
											{stat.title}
										</p>
										{stat.loading ? (
											<Skeleton className="mt-1 h-8 w-16" />
										) : (
											<p className="mt-1 font-bold text-3xl text-[#1a1a2e]">
												{stat.value}
											</p>
										)}
									</div>
									<div
										className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.bg}`}
									>
										<stat.icon className={`h-6 w-6 ${stat.color}`} />
									</div>
								</div>
							</CardContent>
						</Card>
					</Link>
				))}
			</div>
			<div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
				<Card className="border-black/[0.07] bg-white">
					<CardHeader className="pb-3">
						<div className="flex items-center justify-between">
							<CardTitle className="flex items-center gap-2 font-semibold text-[#1a1a2e] text-base">
								<FileTextIcon className="h-4 w-4" /> Recent Prescriptions
							</CardTitle>
							<Link
								className="font-medium text-[#0f6b4f] text-xs hover:underline"
								href="/Patient/prescriptions"
							>
								View all
							</Link>
						</div>
					</CardHeader>
					<CardContent>
						{rxLoading ? (
							<div className="space-y-2">
								{[1, 2, 3].map((i) => (
									<Skeleton className="h-12 rounded-lg" key={i} />
								))}
							</div>
						) : !prescriptions?.length ? (
							<div className="py-8 text-center">
								<FileTextIcon className="mx-auto mb-2 h-8 w-8 text-muted-foreground/30" />
								<p className="text-muted-foreground text-sm">
									No prescriptions yet
								</p>
								<Link
									className="mt-1 inline-block font-medium text-[#0f6b4f] text-sm hover:underline"
									href="/Patient/prescriptions"
								>
									Upload prescription →
								</Link>
							</div>
						) : (
							<div className="space-y-2">
								{prescriptions.slice(0, 4).map((rx: Prescription) => (
									<div
										className="flex items-center justify-between rounded-lg bg-[#f0faf5] px-3 py-2.5"
										key={rx.id}
									>
										<div>
											<p className="font-medium text-[#1a1a2e] text-sm">
												{rx.fileName}
											</p>
											<p className="text-[#888] text-xs">
												{rx.doctorName ?? "No doctor name"} ·{" "}
												{new Date(rx.createdAt).toLocaleDateString("en-IN")}
											</p>
										</div>
										<Badge
											className={`border-0 text-[10px] capitalize ${RX_COLORS[rx.status] ?? ""}`}
										>
											{rx.status}
										</Badge>
									</div>
								))}
							</div>
						)}
					</CardContent>
				</Card>
				<Card className="border-black/[0.07] bg-white">
					<CardHeader className="pb-3">
						<div className="flex items-center justify-between">
							<CardTitle className="flex items-center gap-2 font-semibold text-[#1a1a2e] text-base">
								<PackageIcon className="h-4 w-4" /> Recent Orders
							</CardTitle>
							<Link
								className="font-medium text-[#0f6b4f] text-xs hover:underline"
								href="/Patient/orders"
							>
								View all
							</Link>
						</div>
					</CardHeader>
					<CardContent>
						{oLoading ? (
							<div className="space-y-2">
								{[1, 2, 3].map((i) => (
									<Skeleton className="h-12 rounded-lg" key={i} />
								))}
							</div>
						) : !orders?.length ? (
							<div className="py-8 text-center">
								<PackageIcon className="mx-auto mb-2 h-8 w-8 text-muted-foreground/30" />
								<p className="text-muted-foreground text-sm">No orders yet</p>
							</div>
						) : (
							<div className="space-y-2">
								{orders.slice(0, 4).map((ord: Order) => (
									<Link href={`/Patient/orders/${ord.id}`} key={ord.id}>
										<div className="flex items-center justify-between rounded-lg border border-black/[0.05] bg-[#f0faf5] px-3 py-2.5 transition hover:bg-[#e0f5ec]">
											<div>
												<p className="font-medium text-[#1a1a2e] text-sm">
													{ord.orderRef}
												</p>
												<p className="text-[#888] text-xs">
													{new Date(ord.createdAt).toLocaleDateString("en-IN")}
												</p>
											</div>
											<div className="flex items-center gap-2">
												{ord.totalAmount && (
													<p className="font-semibold text-[#0f6b4f] text-sm">
														₹{Number(ord.totalAmount).toLocaleString()}
													</p>
												)}
												<Badge
													className={`border-0 text-[10px] capitalize ${ORDER_COLORS[ord.status] ?? ""}`}
												>
													{ord.status}
												</Badge>
											</div>
										</div>
									</Link>
								))}
							</div>
						)}
					</CardContent>
				</Card>
			</div>
		</div>
	);
}
