"use client";
import {
	FileTextIcon,
	Loader2Icon,
	PlusIcon,
	Trash2Icon,
	UploadIcon,
} from "lucide-react";
import { useRef, useState } from "react";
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
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { api, type RouterOutputs } from "@/trpc/react";

type Prescription = RouterOutputs["prescription"]["getMyPrescriptions"][number];

const RX_COLORS: Record<string, string> = {
	pending: "bg-yellow-50 text-yellow-700",
	approved: "bg-green-50 text-green-700",
	rejected: "bg-red-50 text-red-600",
};

function fileToBase64(file: File): Promise<string> {
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = () => resolve(reader.result as string);
		reader.onerror = () => reject(new Error("Failed to read file"));
		reader.readAsDataURL(file);
	});
}

export default function PatientPrescriptionsPage() {
	const utils = api.useUtils();
	const fileInputRef = useRef<HTMLInputElement>(null);
	const [open, setOpen] = useState(false);
	const [fileData, setFileData] = useState("");
	const [fileName, setFileName] = useState("");
	const [fileType, setFileType] = useState("");
	const [doctorName, setDoctorName] = useState("");
	const [notes, setNotes] = useState("");
	const [uploading, setUploading] = useState(false);

	const { data: prescriptions, isLoading } =
		api.prescription.getMyPrescriptions.useQuery();

	const { mutate: upload, isPending: submitting } =
		api.prescription.upload.useMutation({
			onSuccess: () => {
				toast.success("Prescription uploaded successfully!");
				setOpen(false);
				setFileData("");
				setFileName("");
				setFileType("");
				setDoctorName("");
				setNotes("");
				void utils.prescription.getMyPrescriptions.invalidate();
			},
			onError: (err: { message: string }) => toast.error(err.message),
		});

	const { mutate: deletePrescription } = api.prescription.delete.useMutation({
		onSuccess: () => {
			toast.success("Prescription deleted");
			void utils.prescription.getMyPrescriptions.invalidate();
		},
		onError: (err: { message: string }) => toast.error(err.message),
	});

	async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
		const file = e.target.files?.[0];
		if (!file) return;
		const allowed = ["image/jpeg", "image/png", "application/pdf"];
		if (!allowed.includes(file.type)) {
			toast.error("Only JPG, PNG, or PDF allowed");
			return;
		}
		if (file.size > 5 * 1024 * 1024) {
			toast.error("File must be under 5MB");
			return;
		}
		setUploading(true);
		try {
			const base64 = await fileToBase64(file);
			setFileData(base64);
			setFileName(file.name);
			setFileType(file.type);
		} catch {
			toast.error("Failed to process file");
		} finally {
			setUploading(false);
			if (fileInputRef.current) fileInputRef.current.value = "";
		}
	}

	return (
		<div className="w-full space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="font-bold text-3xl text-[#0f6b4f]">Prescriptions</h1>
					<p className="mt-1 text-muted-foreground text-sm">
						Upload and manage your medical prescriptions
					</p>
				</div>
				<Dialog onOpenChange={setOpen} open={open}>
					<DialogTrigger asChild>
						<Button className="bg-[#0f6b4f] text-white hover:bg-[#1a8a63]">
							<PlusIcon className="mr-2 h-4 w-4" /> Upload Prescription
						</Button>
					</DialogTrigger>
					<DialogContent className="sm:max-w-md">
						<DialogHeader>
							<DialogTitle>Upload Prescription</DialogTitle>
						</DialogHeader>
						<div className="space-y-4">
							<div className="space-y-2">
								<Label>
									Prescription File <span className="text-red-500">*</span>
								</Label>
								{fileData ? (
									<div className="flex items-center justify-between rounded-lg border border-[#0f6b4f]/20 bg-[#f0faf5] px-3 py-2.5">
										<div className="flex items-center gap-2">
											<FileTextIcon className="h-4 w-4 text-[#0f6b4f]" />
											<span className="font-medium text-[#0f6b4f] text-sm">
												{fileName}
											</span>
										</div>
										<button
											className="text-muted-foreground hover:text-red-500"
											onClick={() => {
												setFileData("");
												setFileName("");
												setFileType("");
											}}
											type="button"
										>
											<Trash2Icon className="h-4 w-4" />
										</button>
									</div>
								) : (
									<button
										className="flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-black/[0.12] border-dashed bg-[#f0faf5] py-8 text-muted-foreground transition hover:border-[#0f6b4f]/40 hover:bg-[#e0f5ec] disabled:opacity-50"
										disabled={uploading}
										onClick={() => fileInputRef.current?.click()}
										type="button"
									>
										{uploading ? (
											<Loader2Icon className="h-6 w-6 animate-spin" />
										) : (
											<UploadIcon className="h-6 w-6" />
										)}
										<span className="text-sm">
											{uploading ? "Processing..." : "Click to upload"}
										</span>
										<span className="text-muted-foreground/70 text-xs">
											JPG, PNG or PDF · Max 5MB
										</span>
									</button>
								)}
								<input
									accept="image/jpeg,image/png,application/pdf"
									className="hidden"
									onChange={handleFileSelect}
									ref={fileInputRef}
									type="file"
								/>
							</div>
							<div className="space-y-1.5">
								<Label>Doctor Name</Label>
								<Input
									onChange={(e) => setDoctorName(e.target.value)}
									placeholder="Dr. Sharma"
									value={doctorName}
								/>
							</div>
							<div className="space-y-1.5">
								<Label>Notes (optional)</Label>
								<Textarea
									onChange={(e) => setNotes(e.target.value)}
									placeholder="Any additional notes..."
									rows={2}
									value={notes}
								/>
							</div>
							<Button
								className="w-full bg-[#0f6b4f] text-white hover:bg-[#1a8a63]"
								disabled={submitting || !fileData || uploading}
								onClick={() =>
									upload({
										fileData,
										fileName,
										fileType,
										doctorName: doctorName || undefined,
										notes: notes || undefined,
									})
								}
							>
								{submitting ? (
									<Loader2Icon className="mr-2 h-4 w-4 animate-spin" />
								) : (
									<UploadIcon className="mr-2 h-4 w-4" />
								)}
								Upload Prescription
							</Button>
						</div>
					</DialogContent>
				</Dialog>
			</div>
			<Card className="border-black/[0.07] bg-white">
				<CardHeader className="pb-3">
					<CardTitle className="flex items-center gap-2 font-semibold text-[#1a1a2e] text-base">
						<FileTextIcon className="h-4 w-4" /> {prescriptions?.length ?? 0}{" "}
						Prescription{prescriptions?.length !== 1 ? "s" : ""}
					</CardTitle>
				</CardHeader>
				<CardContent>
					{isLoading ? (
						<div className="space-y-3">
							{[1, 2, 3].map((i) => (
								<Skeleton className="h-20 rounded-lg" key={i} />
							))}
						</div>
					) : !prescriptions?.length ? (
						<div className="py-14 text-center">
							<FileTextIcon className="mx-auto mb-3 h-10 w-10 text-muted-foreground/30" />
							<p className="text-muted-foreground text-sm">
								No prescriptions uploaded yet
							</p>
						</div>
					) : (
						<div className="space-y-3">
							{prescriptions.map((rx: Prescription) => (
								<div
									className="rounded-xl border border-black/[0.05] bg-[#f0faf5] p-4"
									key={rx.id}
								>
									<div className="flex flex-wrap items-start justify-between gap-3">
										<div className="flex-1">
											<div className="flex flex-wrap items-center gap-2">
												<p className="font-semibold text-[#1a1a2e] text-sm">
													{rx.fileName}
												</p>
												<Badge
													className={`border-0 text-[10px] capitalize ${RX_COLORS[rx.status] ?? ""}`}
												>
													{rx.status}
												</Badge>
											</div>
											{rx.doctorName && (
												<p className="mt-0.5 text-[#888] text-xs">
													Dr. {rx.doctorName}
												</p>
											)}
											<p className="text-[#888] text-xs">
												{new Date(rx.createdAt).toLocaleDateString("en-IN", {
													dateStyle: "medium",
												})}
											</p>
											{rx.rejectionReason && (
												<p className="mt-1 rounded-md bg-red-50 px-2 py-1 text-red-600 text-xs">
													Rejected: {rx.rejectionReason}
												</p>
											)}
											{rx.status === "approved" && (
												<p className="mt-1 text-[#0f6b4f] text-xs">
													✓ Reviewed by {rx.pharmacist?.name ?? "Pharmacist"}
												</p>
											)}
										</div>
										{rx.status === "pending" && (
											<Button
												className="border-red-200 text-red-500 hover:bg-red-50"
												onClick={() => deletePrescription({ id: rx.id })}
												size="sm"
												variant="outline"
											>
												<Trash2Icon className="h-3 w-3" />
											</Button>
										)}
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
