"use client";
import {
	BarChart3Icon,
	FileTextIcon,
	PackageIcon,
	UsersIcon,
} from "lucide-react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/trpc/react";

export default function AdminDashboard() {
	const { data: stats, isLoading } = api.admin.getStats.useQuery();

	const cards = stats
		? [
				{
					title: "Total Users",
					value: stats.totalUsers,
					sub: `${stats.patients} patients · ${stats.pharmacists} pharmacists`,
					icon: UsersIcon,
					href: "/Admin/users",
					color: "text-[#0f6b4f]",
					bg: "bg-[#0f6b4f]/10",
				},
				{
					title: "Total Prescriptions",
					value: stats.totalPrescriptions,
					sub: `${stats.pendingPrescriptions} pending`,
					icon: FileTextIcon,
					href: "/Admin/orders",
					color: "text-amber-600",
					bg: "bg-amber-50",
				},
				{
					title: "Total Orders",
					value: stats.totalOrders,
					sub: `${stats.deliveredOrders} delivered`,
					icon: PackageIcon,
					href: "/Admin/orders",
					color: "text-blue-600",
					bg: "bg-blue-50",
				},
				{
					title: "Revenue",
					value: `₹${stats.totalRevenue.toLocaleString()}`,
					sub: "from delivered orders",
					icon: BarChart3Icon,
					href: "/Admin/reports",
					color: "text-green-600",
					bg: "bg-green-50",
				},
			]
		: [];

	const rxStats = stats
		? [
				{
					label: "Pending Review",
					value: stats.pendingPrescriptions,
					color: "text-amber-600",
					bg: "bg-amber-50",
				},
				{
					label: "Approved",
					value: stats.approvedPrescriptions,
					color: "text-green-600",
					bg: "bg-green-50",
				},
				{
					label: "Rejected",
					value: stats.rejectedPrescriptions,
					color: "text-red-500",
					bg: "bg-red-50",
				},
			]
		: [];

	const orderStats = stats
		? [
				{
					label: "Pending Orders",
					value: stats.pendingOrders,
					color: "text-amber-600",
					bg: "bg-amber-50",
				},
				{
					label: "Delivered",
					value: stats.deliveredOrders,
					color: "text-green-600",
					bg: "bg-green-50",
				},
				{
					label: "Cancelled",
					value: stats.cancelledOrders,
					color: "text-red-500",
					bg: "bg-red-50",
				},
			]
		: [];

	return (
		<div className="w-full space-y-6">
			<div>
				<h1 className="font-bold text-3xl text-[#0f6b4f]">Admin Dashboard</h1>
				<p className="mt-1 text-muted-foreground text-sm">
					Platform overview and management
				</p>
			</div>
			<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
				{isLoading
					? [1, 2, 3, 4].map((i) => (
							<Skeleton className="h-28 rounded-xl" key={i} />
						))
					: cards.map((card) => (
							<Link href={card.href} key={card.title}>
								<Card className="cursor-pointer border-black/[0.07] bg-white transition hover:-translate-y-0.5 hover:shadow-md">
									<CardContent className="p-5">
										<div className="flex items-center justify-between">
											<div>
												<p className="text-muted-foreground text-sm">
													{card.title}
												</p>
												<p className="mt-1 font-bold text-2xl text-[#1a1a2e]">
													{card.value}
												</p>
												<p className="text-muted-foreground text-xs">
													{card.sub}
												</p>
											</div>
											<div
												className={`flex h-12 w-12 items-center justify-center rounded-xl ${card.bg}`}
											>
												<card.icon className={`h-6 w-6 ${card.color}`} />
											</div>
										</div>
									</CardContent>
								</Card>
							</Link>
						))}
			</div>
			{stats && (
				<div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
					<Card className="border-black/[0.07] bg-white">
						<CardHeader className="pb-3">
							<CardTitle className="flex items-center gap-2 font-semibold text-[#1a1a2e] text-base">
								<FileTextIcon className="h-4 w-4" /> Prescription Stats
							</CardTitle>
						</CardHeader>
						<CardContent className="space-y-3">
							{rxStats.map((s) => (
								<div
									className={`flex items-center justify-between rounded-xl px-4 py-3 ${s.bg}`}
									key={s.label}
								>
									<span className="font-medium text-[#1a1a2e] text-sm">
										{s.label}
									</span>
									<span className={`font-black text-xl ${s.color}`}>
										{s.value}
									</span>
								</div>
							))}
						</CardContent>
					</Card>
					<Card className="border-black/[0.07] bg-white">
						<CardHeader className="pb-3">
							<CardTitle className="flex items-center gap-2 font-semibold text-[#1a1a2e] text-base">
								<PackageIcon className="h-4 w-4" /> Order Stats
							</CardTitle>
						</CardHeader>
						<CardContent className="space-y-3">
							{orderStats.map((s) => (
								<div
									className={`flex items-center justify-between rounded-xl px-4 py-3 ${s.bg}`}
									key={s.label}
								>
									<span className="font-medium text-[#1a1a2e] text-sm">
										{s.label}
									</span>
									<span className={`font-black text-xl ${s.color}`}>
										{s.value}
									</span>
								</div>
							))}
						</CardContent>
					</Card>
				</div>
			)}
		</div>
	);
}
