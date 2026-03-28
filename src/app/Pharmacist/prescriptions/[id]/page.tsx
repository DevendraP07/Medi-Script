"use client";
import {
	ArrowLeftIcon,
	CheckCircleIcon,
	FileTextIcon,
	Loader2Icon,
	UserIcon,
	XCircleIcon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { use, useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/trpc/react";

const RX_COLORS: Record<string, string> = {
	pending: "bg-yellow-50 text-yellow-700",
	approved: "bg-green-50 text-green-700",
	rejected: "bg-red-50 text-red-600",
};

export default function PharmacistPrescriptionDetailPage({
	params,
}: {
	params: Promise<{ id: string }>;
}) {
	const { id } = use(params);
	const utils = api.useUtils();
	const [rejectionReason, setRejectionReason] = useState("");
	const [action, setAction] = useState<"approve" | "reject" | null>(null);

	const { data: rx, isLoading } = api.prescription.getById.useQuery({ id });

	const { mutate: review, isPending: reviewing } =
		api.prescription.review.useMutation({
			onSuccess: () => {
				toast.success(
					`Prescription ${action === "approve" ? "approved" : "rejected"}`,
				);
				setAction(null);
				setRejectionReason("");
				void utils.prescription.getById.invalidate({ id });
				void utils.prescription.getAllForReview.invalidate();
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
	if (!rx)
		return <p className="text-muted-foreground">Prescription not found</p>;

	const isImage = rx.fileType.startsWith("image/");
	const patientFields = [
		{ label: "Name", value: rx.patient.name },
		{ label: "Email", value: rx.patient.email },
		{ label: "Phone", value: rx.patient.phone ?? "—" },
		{ label: "Doctor", value: rx.doctorName ?? "Not specified" },
		{
			label: "Uploaded",
			value: new Date(rx.createdAt).toLocaleDateString("en-IN"),
		},
	];

	return (
		<div className="w-full space-y-6">
			<div className="flex items-center gap-3">
				<Button asChild className="border-black/10" size="sm" variant="outline">
					<Link href="/Pharmacist/prescriptions">
						<ArrowLeftIcon className="mr-1 h-4 w-4" /> Back
					</Link>
				</Button>
				<div className="flex-1">
					<h1 className="font-bold text-2xl text-[#0f6b4f]">
						Review Prescription
					</h1>
				</div>
				<Badge className={`border-0 capitalize ${RX_COLORS[rx.status] ?? ""}`}>
					{rx.status}
				</Badge>
			</div>
			<div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
				<div className="space-y-4 lg:col-span-2">
					<Card className="border-black/[0.07] bg-white">
						<CardHeader className="pb-2">
							<CardTitle className="flex items-center gap-2 font-semibold text-[#1a1a2e] text-base">
								<FileTextIcon className="h-4 w-4" /> Prescription File
							</CardTitle>
						</CardHeader>
						<CardContent>
							<div className="overflow-hidden rounded-xl border border-black/[0.08] bg-[#f0faf5]">
								{isImage ? (
									<Image
										alt="Prescription"
										className="h-auto w-full object-contain"
										height={600}
										src={rx.fileData}
										unoptimized
										width={800}
									/>
								) : (
									<div className="flex flex-col items-center justify-center gap-3 py-16">
										<FileTextIcon className="h-12 w-12 text-[#0f6b4f]/50" />
										<p className="font-medium text-[#0f6b4f]">{rx.fileName}</p>
										<p className="text-muted-foreground text-sm">
											PDF file — open in new tab to view
										</p>
										<a
											className="rounded-lg bg-[#0f6b4f] px-4 py-2 text-sm text-white hover:bg-[#1a8a63]"
											href={rx.fileData}
											rel="noreferrer"
											target="_blank"
										>
											Open PDF
										</a>
									</div>
								)}
							</div>
						</CardContent>
					</Card>
				</div>
				<div className="space-y-4">
					<Card className="border-black/[0.07] bg-white">
						<CardHeader className="pb-2">
							<CardTitle className="flex items-center gap-2 font-semibold text-[#1a1a2e] text-base">
								<UserIcon className="h-4 w-4" /> Patient
							</CardTitle>
						</CardHeader>
						<CardContent className="space-y-2 text-sm">
							{patientFields.map((f) => (
								<div
									className="flex justify-between rounded-lg bg-[#f0faf5] px-3 py-2"
									key={f.label}
								>
									<span className="text-muted-foreground">{f.label}</span>
									<span className="font-medium text-[#1a1a2e]">{f.value}</span>
								</div>
							))}
							{rx.notes && (
								<>
									<Separator />
									<p className="text-muted-foreground text-xs">
										Notes: {rx.notes}
									</p>
								</>
							)}
						</CardContent>
					</Card>

					{rx.status === "pending" && (
						<Card className="border-black/[0.07] bg-white">
							<CardHeader className="pb-2">
								<CardTitle className="font-semibold text-[#1a1a2e] text-base">
									Review Decision
								</CardTitle>
							</CardHeader>
							<CardContent className="space-y-3">
								{action === "reject" && (
									<div className="space-y-1.5">
										<Label>
											Rejection Reason <span className="text-red-500">*</span>
										</Label>
										<Textarea
											onChange={(e) => setRejectionReason(e.target.value)}
											placeholder="Reason for rejection..."
											rows={3}
											value={rejectionReason}
										/>
									</div>
								)}
								<div className="space-y-2">
									{action !== "reject" && (
										<Button
											className="w-full bg-green-600 text-white hover:bg-green-700"
											disabled={reviewing}
											onClick={() => {
												setAction("approve");
												review({ id, status: "approved" });
											}}
										>
											{reviewing && action === "approve" ? (
												<Loader2Icon className="mr-2 h-4 w-4 animate-spin" />
											) : (
												<CheckCircleIcon className="mr-2 h-4 w-4" />
											)}
											Approve Prescription
										</Button>
									)}
									{action !== "approve" &&
										(action === "reject" ? (
											<div className="space-y-2">
												<Button
													className="w-full bg-red-500 text-white hover:bg-red-600"
													disabled={reviewing || !rejectionReason.trim()}
													onClick={() =>
														review({ id, status: "rejected", rejectionReason })
													}
												>
													{reviewing ? (
														<Loader2Icon className="mr-2 h-4 w-4 animate-spin" />
													) : (
														<XCircleIcon className="mr-2 h-4 w-4" />
													)}
													Confirm Rejection
												</Button>
												<Button
													className="w-full border-black/10"
													onClick={() => {
														setAction(null);
														setRejectionReason("");
													}}
													variant="outline"
												>
													Cancel
												</Button>
											</div>
										) : (
											<Button
												className="w-full border-red-200 text-red-500 hover:bg-red-50"
												onClick={() => setAction("reject")}
												variant="outline"
											>
												<XCircleIcon className="mr-2 h-4 w-4" /> Reject
												Prescription
											</Button>
										))}
								</div>
							</CardContent>
						</Card>
					)}

					{rx.status !== "pending" && (
						<div
							className={`rounded-xl p-4 text-sm ${rx.status === "approved" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600"}`}
						>
							<p className="font-semibold capitalize">{rx.status}</p>
							{rx.rejectionReason && (
								<p className="mt-1 text-xs">Reason: {rx.rejectionReason}</p>
							)}
							{rx.reviewedAt && (
								<p className="mt-1 text-xs">
									Reviewed:{" "}
									{new Date(rx.reviewedAt).toLocaleDateString("en-IN")}
								</p>
							)}
						</div>
					)}
				</div>
			</div>
		</div>
	);
}
