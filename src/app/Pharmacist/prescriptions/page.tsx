"use client";
import { FileTextIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { api, type RouterOutputs } from "@/trpc/react";

type Prescription = RouterOutputs["prescription"]["getAllForReview"][number];

const RX_COLORS: Record<string, string> = {
	pending: "bg-yellow-50 text-yellow-700",
	approved: "bg-green-50 text-green-700",
	rejected: "bg-red-50 text-red-600",
};

export default function PharmacistPrescriptionsPage() {
	const [tab, setTab] = useState("pending");
	const { data: prescriptions, isLoading } =
		api.prescription.getAllForReview.useQuery();
	const filtered =
		tab === "all"
			? prescriptions
			: prescriptions?.filter((p: Prescription) => p.status === tab);

	return (
		<div className="w-full space-y-6">
			<div>
				<h1 className="font-bold text-3xl text-[#0f6b4f]">Prescriptions</h1>
				<p className="mt-1 text-muted-foreground text-sm">
					Review and verify patient prescriptions
				</p>
			</div>
			<Tabs onValueChange={setTab} value={tab}>
				<TabsList className="border border-black/[0.07] bg-white">
					<TabsTrigger value="pending">Pending</TabsTrigger>
					<TabsTrigger value="approved">Approved</TabsTrigger>
					<TabsTrigger value="rejected">Rejected</TabsTrigger>
					<TabsTrigger value="all">All</TabsTrigger>
				</TabsList>
			</Tabs>
			<Card className="border-black/[0.07] bg-white">
				<CardHeader className="pb-3">
					<CardTitle className="flex items-center gap-2 font-semibold text-[#1a1a2e] text-base">
						<FileTextIcon className="h-4 w-4" /> {filtered?.length ?? 0}{" "}
						Prescription{filtered?.length !== 1 ? "s" : ""}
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
							<FileTextIcon className="mx-auto mb-3 h-10 w-10 text-muted-foreground/30" />
							<p className="text-muted-foreground text-sm">
								No prescriptions in this category
							</p>
						</div>
					) : (
						<div className="space-y-3">
							{filtered.map((rx: Prescription) => (
								<div
									className="rounded-xl border border-black/[0.05] bg-[#f0faf5] p-4"
									key={rx.id}
								>
									<div className="flex flex-wrap items-start justify-between gap-3">
										<div className="flex-1">
											<div className="flex flex-wrap items-center gap-2">
												<p className="font-semibold text-[#1a1a2e] text-sm">
													{rx.patient.name}
												</p>
												<Badge
													className={`border-0 text-[10px] capitalize ${RX_COLORS[rx.status] ?? ""}`}
												>
													{rx.status}
												</Badge>
											</div>
											<p className="mt-0.5 text-[#888] text-xs">
												{rx.fileName}
												{rx.doctorName ? ` · Dr. ${rx.doctorName}` : ""}
											</p>
											<p className="text-[#888] text-xs">
												{rx.patient.email}
												{rx.patient.phone ? ` · ${rx.patient.phone}` : ""}
											</p>
											<p className="text-[#888] text-xs">
												{new Date(rx.createdAt).toLocaleDateString("en-IN", {
													dateStyle: "medium",
												})}
											</p>
											{rx.rejectionReason && (
												<p className="mt-1 text-red-500 text-xs">
													Rejected: {rx.rejectionReason}
												</p>
											)}
										</div>
										<Button
											asChild
											className="bg-[#0f6b4f] text-white hover:bg-[#1a8a63]"
											size="sm"
										>
											<Link href={`/Pharmacist/prescriptions/${rx.id}`}>
												{rx.status === "pending" ? "Review" : "View"}
											</Link>
										</Button>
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
