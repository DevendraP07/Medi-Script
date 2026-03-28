"use client";
import {
	ArrowLeftIcon,
	CheckCircleIcon,
	ClockIcon,
	PackageIcon,
	TruckIcon,
} from "lucide-react";
import Link from "next/link";
import { use } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/trpc/react";

const ORDER_COLORS: Record<string, string> = {
	pending: "bg-yellow-50 text-yellow-700",
	approved: "bg-blue-50 text-blue-700",
	processing: "bg-purple-50 text-purple-700",
	ready: "bg-indigo-50 text-indigo-700",
	delivered: "bg-green-50 text-green-700",
	cancelled: "bg-gray-50 text-gray-600",
};
const STEPS = ["pending", "approved", "processing", "ready", "delivered"];

export default function PatientOrderDetailPage({
	params,
}: {
	params: Promise<{ id: string }>;
}) {
	const { id } = use(params);
	const utils = api.useUtils();
	const { data: ord, isLoading } = api.order.getById.useQuery({ id });

	const { mutate: cancel } = api.order.cancel.useMutation({
		onSuccess: () => {
			toast.success("Order cancelled");
			void utils.order.getById.invalidate({ id });
		},
		onError: (err: { message: string }) => toast.error(err.message),
	});

	if (isLoading)
		return (
			<div className="space-y-4">
				<Skeleton className="h-8 w-48" />
				<Skeleton className="h-64 rounded-xl" />
			</div>
		);
	if (!ord) return <p className="text-muted-foreground">Order not found</p>;

	const currentStep = STEPS.indexOf(ord.status);
	const infoFields = [
		{ label: "Order Ref", value: ord.orderRef },
		{ label: "Prescription", value: ord.prescription.fileName },
		{ label: "Delivery Address", value: ord.deliveryAddress },
		{
			label: "Payment Method",
			value: ord.paymentMethod === "cod" ? "Cash on Delivery" : "Online",
		},
		{ label: "Payment Status", value: ord.paymentStatus },
	];

	return (
		<div className="w-full space-y-6">
			<div className="flex items-center gap-3">
				<Button asChild className="border-black/10" size="sm" variant="outline">
					<Link href="/Patient/orders">
						<ArrowLeftIcon className="mr-1 h-4 w-4" /> Back
					</Link>
				</Button>
				<div className="flex-1">
					<h1 className="font-bold text-2xl text-[#0f6b4f]">Order Details</h1>
					<p className="text-muted-foreground text-sm">{ord.orderRef}</p>
				</div>
				<Badge
					className={`border-0 capitalize ${ORDER_COLORS[ord.status] ?? ""}`}
				>
					{ord.status}
				</Badge>
			</div>

			{ord.status !== "cancelled" && (
				<Card className="border-black/[0.07] bg-white">
					<CardHeader className="pb-2">
						<CardTitle className="flex items-center gap-2 font-semibold text-[#1a1a2e] text-base">
							<TruckIcon className="h-4 w-4" /> Order Tracking
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="flex items-center justify-between">
							{STEPS.map((step, idx) => (
								<div className="flex flex-1 items-center" key={step}>
									<div className="flex flex-col items-center gap-1">
										<div
											className={`flex h-8 w-8 items-center justify-center rounded-full font-bold text-xs transition ${idx <= currentStep ? "bg-[#0f6b4f] text-white" : "bg-gray-100 text-gray-400"}`}
										>
											{idx < currentStep ? (
												<CheckCircleIcon className="h-4 w-4" />
											) : idx === currentStep ? (
												<ClockIcon className="h-4 w-4" />
											) : (
												idx + 1
											)}
										</div>
										<p
											className={`text-[10px] capitalize ${idx <= currentStep ? "font-semibold text-[#0f6b4f]" : "text-muted-foreground"}`}
										>
											{step}
										</p>
									</div>
									{idx < STEPS.length - 1 && (
										<div
											className={`mx-1 h-0.5 flex-1 ${idx < currentStep ? "bg-[#0f6b4f]" : "bg-gray-100"}`}
										/>
									)}
								</div>
							))}
						</div>
					</CardContent>
				</Card>
			)}

			<div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
				<Card className="border-black/[0.07] bg-white">
					<CardHeader className="pb-2">
						<CardTitle className="flex items-center gap-2 font-semibold text-[#1a1a2e] text-base">
							<PackageIcon className="h-4 w-4" /> Order Info
						</CardTitle>
					</CardHeader>
					<CardContent className="space-y-3 text-sm">
						{infoFields.map((f) => (
							<div
								className="flex items-start justify-between rounded-lg bg-[#f0faf5] px-3 py-2"
								key={f.label}
							>
								<span className="text-muted-foreground">{f.label}</span>
								<span className="font-medium text-[#1a1a2e] capitalize">
									{f.value}
								</span>
							</div>
						))}
						{ord.totalAmount && (
							<div className="flex items-center justify-between rounded-lg bg-[#f0faf5] px-3 py-2 font-bold">
								<span className="text-muted-foreground">Total Amount</span>
								<span className="text-[#0f6b4f]">
									₹{Number(ord.totalAmount).toLocaleString()}
								</span>
							</div>
						)}
					</CardContent>
				</Card>
				<Card className="border-black/[0.07] bg-white">
					<CardHeader className="pb-2">
						<CardTitle className="font-semibold text-[#1a1a2e] text-base">
							Medicines
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="rounded-xl bg-[#f0faf5] p-4">
							<p className="whitespace-pre-wrap text-[#1a1a2e] text-sm">
								{ord.medicines}
							</p>
						</div>
						{ord.notes && (
							<>
								<Separator className="my-3" />
								<p className="text-muted-foreground text-xs">
									Notes: {ord.notes}
								</p>
							</>
						)}
						{ord.pharmacist && (
							<p className="mt-3 text-[#0f6b4f] text-xs">
								Processed by: {ord.pharmacist.name}
							</p>
						)}
					</CardContent>
				</Card>
			</div>

			{["pending", "approved"].includes(ord.status) && (
				<Button
					className="border-red-200 text-red-500 hover:bg-red-50"
					onClick={() => cancel({ id: ord.id })}
					variant="outline"
				>
					Cancel Order
				</Button>
			)}
		</div>
	);
}
