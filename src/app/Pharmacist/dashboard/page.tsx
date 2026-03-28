"use client";
import {
	CheckCircleIcon,
	ClockIcon,
	FileTextIcon,
	PackageIcon,
} from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { api, type RouterOutputs } from "@/trpc/react";

type Prescription = RouterOutputs["prescription"]["getAllForReview"][number];
type Order = RouterOutputs["order"]["getAll"][number];

const RX_COLORS: Record<string, string> = {
	pending: "bg-yellow-50 text-yellow-700",
	approved: "bg-green-50 text-green-700",
	rejected: "bg-red-50 text-red-600",
};
const ORDER_COLORS: Record<string, string> = {
	pending: "bg-yellow-50 text-yellow-700",
	approved: "bg-blue-50 text-blue-700",
	processing: "bg-purple-50 text-purple-700",
	ready: "bg-indigo-50 text-indigo-700",
	delivered: "bg-green-50 text-green-700",
	cancelled: "bg-gray-50 text-gray-600",
};

export default function PharmacistDashboard() {
	const { data: prescriptions, isLoading: rxLoading } =
		api.prescription.getAllForReview.useQuery();
	const { data: orders, isLoading: oLoading } = api.order.getAll.useQuery();

	const pendingRx =
		prescriptions?.filter((p: Prescription) => p.status === "pending").length ??
		0;
	const approvedRx =
		prescriptions?.filter((p: Prescription) => p.status === "approved")
			.length ?? 0;
	const pendingOrders =
		orders?.filter((o: Order) => o.status === "pending").length ?? 0;
	const processingOrders =
		orders?.filter((o: Order) =>
			["approved", "processing", "ready"].includes(o.status),
		).length ?? 0;

	const stats = [
		{
			title: "Pending Prescriptions",
			value: pendingRx,
			icon: ClockIcon,
			href: "/Pharmacist/prescriptions",
			color: "text-amber-600",
			bg: "bg-amber-50",
			loading: rxLoading,
		},
		{
			title: "Approved",
			value: approvedRx,
			icon: CheckCircleIcon,
			href: "/Pharmacist/prescriptions",
			color: "text-green-600",
			bg: "bg-green-50",
			loading: rxLoading,
		},
		{
			title: "Pending Orders",
			value: pendingOrders,
			icon: PackageIcon,
			href: "/Pharmacist/orders",
			color: "text-[#0f6b4f]",
			bg: "bg-[#0f6b4f]/10",
			loading: oLoading,
		},
		{
			title: "Processing",
			value: processingOrders,
			icon: FileTextIcon,
			href: "/Pharmacist/orders",
			color: "text-purple-600",
			bg: "bg-purple-50",
			loading: oLoading,
		},
	];

	return (
		<div className="w-full space-y-6">
			<div>
				<h1 className="font-bold text-3xl text-[#0f6b4f]">Dashboard</h1>
				<p className="mt-1 text-muted-foreground text-sm">
					Prescription verification and order management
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
			<Card className="border-black/[0.07] bg-white">
				<CardHeader className="pb-3">
					<div className="flex items-center justify-between">
						<CardTitle className="flex items-center gap-2 font-semibold text-[#1a1a2e] text-base">
							<FileTextIcon className="h-4 w-4" /> Pending Review
						</CardTitle>
						<Link
							className="font-medium text-[#0f6b4f] text-xs hover:underline"
							href="/Pharmacist/prescriptions"
						>
							View all
						</Link>
					</div>
				</CardHeader>
				<CardContent>
					{rxLoading ? (
						<div className="space-y-2">
							{[1, 2, 3].map((i) => (
								<Skeleton className="h-14 rounded-lg" key={i} />
							))}
						</div>
					) : (
						<div className="space-y-2">
							{(
								prescriptions?.filter(
									(p: Prescription) => p.status === "pending",
								) ?? []
							)
								.slice(0, 5)
								.map((rx: Prescription) => (
									<Link href={`/Pharmacist/prescriptions/${rx.id}`} key={rx.id}>
										<div className="flex items-center justify-between rounded-lg border border-black/[0.05] bg-[#f0faf5] px-3 py-2.5 transition hover:bg-[#e0f5ec]">
											<div>
												<p className="font-medium text-[#1a1a2e] text-sm">
													{rx.patient.name}
												</p>
												<p className="text-[#888] text-xs">
													{rx.fileName} ·{" "}
													{new Date(rx.createdAt).toLocaleDateString("en-IN")}
												</p>
											</div>
											<Badge
												className={`border-0 text-[10px] capitalize ${RX_COLORS[rx.status] ?? ""}`}
											>
												{rx.status}
											</Badge>
										</div>
									</Link>
								))}
							{(
								prescriptions?.filter(
									(p: Prescription) => p.status === "pending",
								) ?? []
							).length === 0 && (
								<p className="py-6 text-center text-muted-foreground text-sm">
									No pending prescriptions
								</p>
							)}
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
							href="/Pharmacist/orders"
						>
							View all
						</Link>
					</div>
				</CardHeader>
				<CardContent>
					{oLoading ? (
						<div className="space-y-2">
							{[1, 2, 3].map((i) => (
								<Skeleton className="h-14 rounded-lg" key={i} />
							))}
						</div>
					) : (
						<div className="space-y-2">
							{(orders ?? []).slice(0, 5).map((ord: Order) => (
								<div
									className="flex items-center justify-between rounded-lg border border-black/[0.05] bg-[#f0faf5] px-3 py-2.5"
									key={ord.id}
								>
									<div>
										<p className="font-medium text-[#1a1a2e] text-sm">
											{ord.orderRef}
										</p>
										<p className="text-[#888] text-xs">
											{ord.patient.name} ·{" "}
											{new Date(ord.createdAt).toLocaleDateString("en-IN")}
										</p>
									</div>
									<Badge
										className={`border-0 text-[10px] capitalize ${ORDER_COLORS[ord.status] ?? ""}`}
									>
										{ord.status}
									</Badge>
								</div>
							))}
							{(orders ?? []).length === 0 && (
								<p className="py-6 text-center text-muted-foreground text-sm">
									No orders yet
								</p>
							)}
						</div>
					)}
				</CardContent>
			</Card>
		</div>
	);
}
