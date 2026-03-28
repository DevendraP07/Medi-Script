"use client";
import { Loader2Icon, PackageIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { api, type RouterOutputs } from "@/trpc/react";

type Order = RouterOutputs["order"]["getAll"][number];

const ORDER_COLORS: Record<string, string> = {
	pending: "bg-yellow-50 text-yellow-700",
	approved: "bg-blue-50 text-blue-700",
	processing: "bg-purple-50 text-purple-700",
	ready: "bg-indigo-50 text-indigo-700",
	delivered: "bg-green-50 text-green-700",
	cancelled: "bg-gray-50 text-gray-600",
};
const NEXT_STATUS: Record<string, string> = {
	pending: "approved",
	approved: "processing",
	processing: "ready",
	ready: "delivered",
};

export default function PharmacistOrdersPage() {
	const utils = api.useUtils();
	const [tab, setTab] = useState("pending");
	const [updating, setUpdating] = useState<string | null>(null);

	const { data: orders, isLoading } = api.order.getAll.useQuery();

	const { mutate: updateStatus } = api.order.updateStatus.useMutation({
		onSuccess: () => {
			toast.success("Order status updated");
			setUpdating(null);
			void utils.order.getAll.invalidate();
		},
		onError: (err: { message: string }) => {
			toast.error(err.message);
			setUpdating(null);
		},
	});

	const filtered =
		tab === "all" ? orders : orders?.filter((o: Order) => o.status === tab);

	return (
		<div className="w-full space-y-6">
			<div>
				<h1 className="font-bold text-3xl text-[#0f6b4f]">Orders</h1>
				<p className="mt-1 text-muted-foreground text-sm">
					Process and manage medicine orders
				</p>
			</div>
			<Tabs onValueChange={setTab} value={tab}>
				<TabsList className="border border-black/[0.07] bg-white">
					<TabsTrigger value="pending">Pending</TabsTrigger>
					<TabsTrigger value="approved">Approved</TabsTrigger>
					<TabsTrigger value="processing">Processing</TabsTrigger>
					<TabsTrigger value="ready">Ready</TabsTrigger>
					<TabsTrigger value="delivered">Delivered</TabsTrigger>
					<TabsTrigger value="all">All</TabsTrigger>
				</TabsList>
			</Tabs>
			<Card className="border-black/[0.07] bg-white">
				<CardHeader className="pb-3">
					<CardTitle className="flex items-center gap-2 font-semibold text-[#1a1a2e] text-base">
						<PackageIcon className="h-4 w-4" /> {filtered?.length ?? 0} Order
						{filtered?.length !== 1 ? "s" : ""}
					</CardTitle>
				</CardHeader>
				<CardContent>
					{isLoading ? (
						<div className="space-y-3">
							{[1, 2, 3].map((i) => (
								<Skeleton className="h-20 rounded-lg" key={i} />
							))}
						</div>
					) : !filtered?.length ? (
						<div className="py-12 text-center">
							<PackageIcon className="mx-auto mb-3 h-10 w-10 text-muted-foreground/30" />
							<p className="text-muted-foreground text-sm">
								No orders in this category
							</p>
						</div>
					) : (
						<div className="space-y-3">
							{filtered.map((ord: Order) => {
								const nextStatus = NEXT_STATUS[ord.status];
								return (
									<div
										className="rounded-xl border border-black/[0.05] bg-[#f0faf5] p-4"
										key={ord.id}
									>
										<div className="flex flex-wrap items-start justify-between gap-3">
											<div className="flex-1">
												<div className="flex flex-wrap items-center gap-2">
													<p className="font-semibold text-[#1a1a2e] text-sm">
														{ord.orderRef}
													</p>
													<Badge
														className={`border-0 text-[10px] capitalize ${ORDER_COLORS[ord.status] ?? ""}`}
													>
														{ord.status}
													</Badge>
												</div>
												<p className="mt-0.5 text-[#888] text-xs">
													{ord.patient.name} · {ord.patient.email}
												</p>
												<p className="text-[#888] text-xs">
													Rx: {ord.prescription.fileName}
												</p>
												<p className="text-[#888] text-xs">
													{new Date(ord.createdAt).toLocaleDateString("en-IN", {
														dateStyle: "medium",
													})}
												</p>
												{ord.totalAmount && (
													<p className="mt-1 font-bold text-[#0f6b4f] text-sm">
														₹{Number(ord.totalAmount).toLocaleString()}
													</p>
												)}
											</div>
											{nextStatus && (
												<Button
													className="bg-[#0f6b4f] text-white hover:bg-[#1a8a63]"
													disabled={updating === ord.id}
													onClick={() => {
														setUpdating(ord.id);
														updateStatus({
															id: ord.id,
															status: nextStatus as
																| "approved"
																| "processing"
																| "ready"
																| "delivered",
														});
													}}
													size="sm"
												>
													{updating === ord.id ? (
														<Loader2Icon className="mr-2 h-3 w-3 animate-spin" />
													) : null}
													Mark{" "}
													{nextStatus.charAt(0).toUpperCase() +
														nextStatus.slice(1)}
												</Button>
											)}
										</div>
									</div>
								);
							})}
						</div>
					)}
				</CardContent>
			</Card>
		</div>
	);
}
