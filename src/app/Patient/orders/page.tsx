"use client";
import { Loader2Icon, PackageIcon, PlusIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { api, type RouterOutputs } from "@/trpc/react";

type Order = RouterOutputs["order"]["getMyOrders"][number];
type Prescription = RouterOutputs["prescription"]["getMyPrescriptions"][number];

const ORDER_COLORS: Record<string, string> = {
	pending: "bg-yellow-50 text-yellow-700",
	approved: "bg-blue-50 text-blue-700",
	processing: "bg-purple-50 text-purple-700",
	ready: "bg-indigo-50 text-indigo-700",
	delivered: "bg-green-50 text-green-700",
	cancelled: "bg-gray-50 text-gray-600",
};

export default function PatientOrdersPage() {
	const utils = api.useUtils();
	const [tab, setTab] = useState("all");
	const [orderOpen, setOrderOpen] = useState(false);
	const [rxId, setRxId] = useState("none");
	const [address, setAddress] = useState("");
	const [medicines, setMedicines] = useState("");
	const [payMethod, setPayMethod] = useState<"cod" | "online">("cod");
	const [notes, setNotes] = useState("");

	const { data: orders, isLoading } = api.order.getMyOrders.useQuery();
	const { data: prescriptions } =
		api.prescription.getMyPrescriptions.useQuery();
	const approvedRx =
		prescriptions?.filter((p: Prescription) => p.status === "approved") ?? [];

	const { mutate: placeOrder, isPending: placing } =
		api.order.place.useMutation({
			onSuccess: () => {
				toast.success("Order placed successfully!");
				setOrderOpen(false);
				setRxId("none");
				setAddress("");
				setMedicines("");
				setNotes("");
				void utils.order.getMyOrders.invalidate();
			},
			onError: (err: { message: string }) => toast.error(err.message),
		});

	const { mutate: cancelOrder } = api.order.cancel.useMutation({
		onSuccess: () => {
			toast.success("Order cancelled");
			void utils.order.getMyOrders.invalidate();
		},
		onError: (err: { message: string }) => toast.error(err.message),
	});

	const filtered = orders?.filter(
		(o: Order) => tab === "all" || o.status === tab,
	);

	return (
		<div className="w-full space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="font-bold text-3xl text-[#0f6b4f]">My Orders</h1>
					<p className="mt-1 text-muted-foreground text-sm">
						Track and manage your medicine orders
					</p>
				</div>
				<Dialog onOpenChange={setOrderOpen} open={orderOpen}>
					<DialogTrigger asChild>
						<Button className="bg-[#0f6b4f] text-white hover:bg-[#1a8a63]">
							<PlusIcon className="mr-2 h-4 w-4" /> Place Order
						</Button>
					</DialogTrigger>
					<DialogContent className="sm:max-w-md">
						<DialogHeader>
							<DialogTitle>Place New Order</DialogTitle>
						</DialogHeader>
						<div className="space-y-4">
							<div className="space-y-1.5">
								<Label>
									Approved Prescription <span className="text-red-500">*</span>
								</Label>
								<Select onValueChange={setRxId} value={rxId}>
									<SelectTrigger>
										<SelectValue placeholder="Select prescription" />
									</SelectTrigger>
									<SelectContent>
										<SelectItem disabled value="none">
											Select prescription
										</SelectItem>
										{approvedRx.map((rx: Prescription) => (
											<SelectItem key={rx.id} value={rx.id}>
												{rx.fileName}
												{rx.doctorName ? ` — Dr. ${rx.doctorName}` : ""}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
								{approvedRx.length === 0 && (
									<p className="text-muted-foreground text-xs">
										No approved prescriptions yet.
									</p>
								)}
							</div>
							<div className="space-y-1.5">
								<Label>
									Delivery Address <span className="text-red-500">*</span>
								</Label>
								<Textarea
									onChange={(e) => setAddress(e.target.value)}
									placeholder="Full delivery address..."
									rows={2}
									value={address}
								/>
							</div>
							<div className="space-y-1.5">
								<Label>
									Medicines Required <span className="text-red-500">*</span>
								</Label>
								<Textarea
									onChange={(e) => setMedicines(e.target.value)}
									placeholder="List medicines from prescription..."
									rows={3}
									value={medicines}
								/>
							</div>
							<div className="space-y-1.5">
								<Label>Payment Method</Label>
								<Select
									onValueChange={(v) => setPayMethod(v as "cod" | "online")}
									value={payMethod}
								>
									<SelectTrigger>
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="cod">Cash on Delivery</SelectItem>
										<SelectItem value="online">Online Payment</SelectItem>
									</SelectContent>
								</Select>
							</div>
							<div className="space-y-1.5">
								<Label>Notes (optional)</Label>
								<Input
									onChange={(e) => setNotes(e.target.value)}
									placeholder="Any special instructions..."
									value={notes}
								/>
							</div>
							<Button
								className="w-full bg-[#0f6b4f] text-white hover:bg-[#1a8a63]"
								disabled={placing || rxId === "none" || !address || !medicines}
								onClick={() =>
									placeOrder({
										prescriptionId: rxId,
										deliveryAddress: address,
										medicines,
										paymentMethod: payMethod,
										notes: notes || undefined,
									})
								}
							>
								{placing ? (
									<Loader2Icon className="mr-2 h-4 w-4 animate-spin" />
								) : (
									<PlusIcon className="mr-2 h-4 w-4" />
								)}
								Place Order
							</Button>
						</div>
					</DialogContent>
				</Dialog>
			</div>
			<Tabs onValueChange={setTab} value={tab}>
				<TabsList className="border border-black/[0.07] bg-white">
					<TabsTrigger value="all">All</TabsTrigger>
					<TabsTrigger value="pending">Pending</TabsTrigger>
					<TabsTrigger value="approved">Approved</TabsTrigger>
					<TabsTrigger value="delivered">Delivered</TabsTrigger>
					<TabsTrigger value="cancelled">Cancelled</TabsTrigger>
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
							<p className="text-muted-foreground text-sm">No orders found</p>
						</div>
					) : (
						<div className="space-y-3">
							{filtered.map((ord: Order) => (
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
										<div className="flex gap-2">
											<Button
												asChild
												className="border-black/10 text-[#0f6b4f]"
												size="sm"
												variant="outline"
											>
												<Link href={`/Patient/orders/${ord.id}`}>Details</Link>
											</Button>
											{["pending", "approved"].includes(ord.status) && (
												<Button
													className="border-red-200 text-red-500 hover:bg-red-50"
													onClick={() => cancelOrder({ id: ord.id })}
													size="sm"
													variant="outline"
												>
													Cancel
												</Button>
											)}
										</div>
									</div>
								</div>
							))}
						</div>
					)}
				</CardContent>
			</Card>
		</div>
	);
}
