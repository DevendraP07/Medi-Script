"use client";
import { Loader2Icon, Pencil, UserIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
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
import { api } from "@/trpc/react";

export default function PatientProfilePage() {
	const utils = api.useUtils();
	const { data: profile, isLoading } = api.profile.getMe.useQuery();
	const [editOpen, setEditOpen] = useState(false);
	const [form, setForm] = useState({ name: "", phone: "", address: "" });

	useEffect(() => {
		if (profile)
			setForm({
				name: profile.name,
				phone: profile.phone ?? "",
				address: profile.address ?? "",
			});
	}, [profile]);

	const { mutate: updateProfile, isPending: updating } =
		api.profile.update.useMutation({
			onSuccess: () => {
				toast.success("Profile updated");
				setEditOpen(false);
				void utils.profile.getMe.invalidate();
			},
			onError: (err: { message: string }) => toast.error(err.message),
		});

	const fields = [
		{ label: "Full Name", value: profile?.name },
		{ label: "Email", value: profile?.email },
		{ label: "Phone", value: profile?.phone ?? "Not set" },
		{ label: "Address", value: profile?.address ?? "Not set" },
		{ label: "Account Type", value: "Patient" },
		{
			label: "Member Since",
			value: profile?.createdAt
				? new Date(profile.createdAt).toLocaleDateString("en-IN", {
						dateStyle: "medium",
					})
				: "—",
		},
	];

	return (
		<div className="w-full space-y-6">
			<div>
				<h1 className="font-bold text-3xl text-[#0f6b4f]">Profile</h1>
				<p className="mt-1 text-muted-foreground text-sm">
					Manage your personal details
				</p>
			</div>
			<Card className="border-black/[0.07] bg-white">
				<CardHeader className="pb-2">
					<div className="flex items-center justify-between">
						<CardTitle className="flex items-center gap-2 font-semibold text-[#1a1a2e] text-base">
							<UserIcon className="h-4 w-4" /> Personal Details
						</CardTitle>
						<Dialog onOpenChange={setEditOpen} open={editOpen}>
							<DialogTrigger asChild>
								<Button
									className="border-black/10 text-[#0f6b4f]"
									size="sm"
									variant="outline"
								>
									<Pencil className="mr-2 h-3 w-3" /> Edit
								</Button>
							</DialogTrigger>
							<DialogContent className="sm:max-w-md">
								<DialogHeader>
									<DialogTitle>Edit Profile</DialogTitle>
								</DialogHeader>
								<div className="space-y-4">
									<div className="space-y-1.5">
										<Label>Full Name</Label>
										<Input
											onChange={(e) =>
												setForm((p) => ({ ...p, name: e.target.value }))
											}
											value={form.name}
										/>
									</div>
									<div className="space-y-1.5">
										<Label>Phone</Label>
										<Input
											onChange={(e) =>
												setForm((p) => ({ ...p, phone: e.target.value }))
											}
											placeholder="+91 XXXXX XXXXX"
											value={form.phone}
										/>
									</div>
									<div className="space-y-1.5">
										<Label>Address</Label>
										<Textarea
											onChange={(e) =>
												setForm((p) => ({ ...p, address: e.target.value }))
											}
											placeholder="Your delivery address"
											rows={2}
											value={form.address}
										/>
									</div>
									<Button
										className="w-full bg-[#0f6b4f] text-white hover:bg-[#1a8a63]"
										disabled={updating}
										onClick={() =>
											updateProfile({
												name: form.name,
												phone: form.phone,
												address: form.address,
											})
										}
									>
										{updating ? (
											<Loader2Icon className="mr-2 h-4 w-4 animate-spin" />
										) : (
											"Save Changes"
										)}
									</Button>
								</div>
							</DialogContent>
						</Dialog>
					</div>
				</CardHeader>
				<CardContent>
					{isLoading ? (
						<div className="space-y-3">
							{[1, 2, 3, 4].map((i) => (
								<Skeleton className="h-8 rounded" key={i} />
							))}
						</div>
					) : (
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							{fields.map((field) => (
								<div key={field.label}>
									<p className="text-muted-foreground text-xs">{field.label}</p>
									<p className="mt-0.5 font-medium text-[#1a1a2e]">
										{field.value}
									</p>
								</div>
							))}
						</div>
					)}
				</CardContent>
			</Card>
		</div>
	);
}
