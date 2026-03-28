"use client";
import {
	BarChart3Icon,
	CheckCircleIcon,
	ClockIcon,
	PackageIcon,
	TrendingUpIcon,
	UsersIcon,
	XCircleIcon,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/trpc/react";

export default function AdminReportsPage() {
	const { data: stats, isLoading } = api.admin.getStats.useQuery();

	if (isLoading) {
		return (
			<div className="w-full space-y-6">
				<div>
					<Skeleton className="h-8 w-48" />
					<Skeleton className="mt-2 h-4 w-64" />
				</div>
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
					{[1, 2, 3, 4, 5, 6].map((i) => (
						<Skeleton className="h-28 rounded-xl" key={i} />
					))}
				</div>
			</div>
		);
	}

	if (!stats)
		return <p className="text-muted-foreground">Could not load report data</p>;

	const rxApprovalRate =
		stats.totalPrescriptions > 0
			? Math.round(
					(stats.approvedPrescriptions / stats.totalPrescriptions) * 100,
				)
			: 0;

	const orderDeliveryRate =
		stats.totalOrders > 0
			? Math.round((stats.deliveredOrders / stats.totalOrders) * 100)
			: 0;

	return (
		<div className="w-full space-y-6">
			<div>
				<h1 className="font-bold text-3xl text-[#0f6b4f]">
					Reports & Analytics
				</h1>
				<p className="mt-1 text-muted-foreground text-sm">
					Platform usage statistics and performance insights
				</p>
			</div>

			{/* USER STATS */}
			<div>
				<p className="mb-3 font-semibold text-[#1a1a2e] text-sm uppercase tracking-wider">
					User Overview
				</p>
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
					{[
						{
							label: "Total Users",
							value: stats.totalUsers,
							icon: UsersIcon,
							color: "text-[#0f6b4f]",
							bg: "bg-[#0f6b4f]/10",
						},
						{
							label: "Patients",
							value: stats.patients,
							icon: UsersIcon,
							color: "text-blue-600",
							bg: "bg-blue-50",
						},
						{
							label: "Pharmacists",
							value: stats.pharmacists,
							icon: UsersIcon,
							color: "text-purple-600",
							bg: "bg-purple-50",
						},
					].map((s) => (
						<Card className="border-black/[0.07] bg-white" key={s.label}>
							<CardContent className="p-5">
								<div className="flex items-center justify-between">
									<div>
										<p className="text-muted-foreground text-sm">{s.label}</p>
										<p className={`mt-1 font-black text-3xl ${s.color}`}>
											{s.value}
										</p>
									</div>
									<div
										className={`flex h-11 w-11 items-center justify-center rounded-xl ${s.bg}`}
									>
										<s.icon className={`h-5 w-5 ${s.color}`} />
									</div>
								</div>
							</CardContent>
						</Card>
					))}
				</div>
			</div>

			{/* PRESCRIPTION STATS */}
			<div>
				<p className="mb-3 font-semibold text-[#1a1a2e] text-sm uppercase tracking-wider">
					Prescription Analytics
				</p>
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
					{[
						{
							label: "Total Uploaded",
							value: stats.totalPrescriptions,
							icon: BarChart3Icon,
							color: "text-[#0f6b4f]",
							bg: "bg-[#0f6b4f]/10",
						},
						{
							label: "Pending Review",
							value: stats.pendingPrescriptions,
							icon: ClockIcon,
							color: "text-amber-600",
							bg: "bg-amber-50",
						},
						{
							label: "Approved",
							value: stats.approvedPrescriptions,
							icon: CheckCircleIcon,
							color: "text-green-600",
							bg: "bg-green-50",
						},
						{
							label: "Rejected",
							value: stats.rejectedPrescriptions,
							icon: XCircleIcon,
							color: "text-red-500",
							bg: "bg-red-50",
						},
					].map((s) => (
						<Card className="border-black/[0.07] bg-white" key={s.label}>
							<CardContent className="p-5">
								<div className="flex items-center justify-between">
									<div>
										<p className="text-muted-foreground text-sm">{s.label}</p>
										<p className={`mt-1 font-black text-2xl ${s.color}`}>
											{s.value}
										</p>
									</div>
									<div
										className={`flex h-11 w-11 items-center justify-center rounded-xl ${s.bg}`}
									>
										<s.icon className={`h-5 w-5 ${s.color}`} />
									</div>
								</div>
							</CardContent>
						</Card>
					))}
				</div>

				{/* Approval Rate Bar */}
				<Card className="mt-4 border-black/[0.07] bg-white">
					<CardContent className="p-5">
						<div className="flex items-center justify-between text-sm">
							<span className="font-medium text-[#1a1a2e]">
								Prescription Approval Rate
							</span>
							<span className="font-bold text-[#0f6b4f]">
								{rxApprovalRate}%
							</span>
						</div>
						<div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-[#f0faf5]">
							<div
								className="h-full rounded-full bg-[#0f6b4f] transition-all"
								style={{ width: `${rxApprovalRate}%` }}
							/>
						</div>
						<div className="mt-2 flex justify-between text-muted-foreground text-xs">
							<span>{stats.approvedPrescriptions} approved</span>
							<span>{stats.rejectedPrescriptions} rejected</span>
						</div>
					</CardContent>
				</Card>
			</div>

			{/* ORDER STATS */}
			<div>
				<p className="mb-3 font-semibold text-[#1a1a2e] text-sm uppercase tracking-wider">
					Order Analytics
				</p>
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
					{[
						{
							label: "Total Orders",
							value: stats.totalOrders,
							icon: PackageIcon,
							color: "text-[#0f6b4f]",
							bg: "bg-[#0f6b4f]/10",
						},
						{
							label: "Pending",
							value: stats.pendingOrders,
							icon: ClockIcon,
							color: "text-amber-600",
							bg: "bg-amber-50",
						},
						{
							label: "Delivered",
							value: stats.deliveredOrders,
							icon: CheckCircleIcon,
							color: "text-green-600",
							bg: "bg-green-50",
						},
						{
							label: "Cancelled",
							value: stats.cancelledOrders,
							icon: XCircleIcon,
							color: "text-red-500",
							bg: "bg-red-50",
						},
					].map((s) => (
						<Card className="border-black/[0.07] bg-white" key={s.label}>
							<CardContent className="p-5">
								<div className="flex items-center justify-between">
									<div>
										<p className="text-muted-foreground text-sm">{s.label}</p>
										<p className={`mt-1 font-black text-2xl ${s.color}`}>
											{s.value}
										</p>
									</div>
									<div
										className={`flex h-11 w-11 items-center justify-center rounded-xl ${s.bg}`}
									>
										<s.icon className={`h-5 w-5 ${s.color}`} />
									</div>
								</div>
							</CardContent>
						</Card>
					))}
				</div>

				{/* Delivery Rate + Revenue */}
				<div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
					<Card className="border-black/[0.07] bg-white">
						<CardContent className="p-5">
							<div className="flex items-center justify-between text-sm">
								<span className="font-medium text-[#1a1a2e]">
									Order Delivery Rate
								</span>
								<span className="font-bold text-green-600">
									{orderDeliveryRate}%
								</span>
							</div>
							<div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-[#f0faf5]">
								<div
									className="h-full rounded-full bg-green-500 transition-all"
									style={{ width: `${orderDeliveryRate}%` }}
								/>
							</div>
							<div className="mt-2 flex justify-between text-muted-foreground text-xs">
								<span>{stats.deliveredOrders} delivered</span>
								<span>{stats.cancelledOrders} cancelled</span>
							</div>
						</CardContent>
					</Card>

					<Card className="border-[#0f6b4f]/20 bg-[#0f6b4f]">
						<CardContent className="p-5">
							<div className="flex items-center justify-between">
								<div>
									<p className="text-sm text-white/70">Total Revenue</p>
									<p className="mt-1 font-black text-3xl text-white">
										₹{stats.totalRevenue.toLocaleString()}
									</p>
									<p className="mt-1 text-white/60 text-xs">
										from delivered orders
									</p>
								</div>
								<div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10">
									<TrendingUpIcon className="h-6 w-6 text-white" />
								</div>
							</div>
						</CardContent>
					</Card>
				</div>
			</div>
		</div>
	);
}
