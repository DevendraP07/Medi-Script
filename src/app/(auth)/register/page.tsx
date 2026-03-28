"use client";
import {
	EyeIcon,
	EyeOffIcon,
	Loader2Icon,
	ShieldIcon,
	StethoscopeIcon,
	UserIcon,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/server/better-auth/client";

type Role = "patient" | "pharmacist" | "admin";

export default function RegisterPage() {
	const router = useRouter();
	const [loading, setLoading] = useState(false);
	const [showPassword, setShowPassword] = useState(false);
	const [role, setRole] = useState<Role>("patient");
	const [form, setForm] = useState({
		name: "",
		email: "",
		phone: "",
		password: "",
		address: "",
		licenseNumber: "",
	});

	async function handleSubmit(e: React.FormEvent) {
		e.preventDefault();
		if (form.password.length < 8) {
			toast.error("Password must be at least 8 characters");
			return;
		}
		if (role === "pharmacist" && !form.licenseNumber) {
			toast.error("License number is required for pharmacists");
			return;
		}
		setLoading(true);
		try {
			const { error } = await authClient.signUp.email({
				name: form.name,
				email: form.email,
				password: form.password,
				// @ts-expect-error — additionalFields
				role,
				phone: form.phone,
				address: form.address,
				licenseNumber: role === "pharmacist" ? form.licenseNumber : undefined,
			});
			if (error) {
				toast.error(error.message ?? "Registration failed");
				return;
			}
			toast.success("Account created! Please sign in.");
			router.push("/login");
		} catch {
			toast.error("Something went wrong");
		} finally {
			setLoading(false);
		}
	}

	const roles: {
		value: Role;
		label: string;
		sub: string;
		icon: React.ElementType;
		active: string;
		border: string;
	}[] = [
		{
			value: "patient",
			label: "Patient",
			sub: "Order medicines",
			icon: UserIcon,
			active: "border-[#0f6b4f] bg-[#0f6b4f]/5",
			border: "border-black/[0.08] hover:border-[#0f6b4f]/30",
		},
		{
			value: "pharmacist",
			label: "Pharmacist",
			sub: "Verify & dispense",
			icon: StethoscopeIcon,
			active: "border-[#10b981] bg-[#10b981]/5",
			border: "border-black/[0.08] hover:border-[#10b981]/30",
		},
		{
			value: "admin",
			label: "Admin",
			sub: "Manage platform",
			icon: ShieldIcon,
			active: "border-blue-500 bg-blue-500/5",
			border: "border-black/[0.08] hover:border-blue-500/30",
		},
	];

	return (
		<div className="flex min-h-screen items-center justify-center bg-[#f0faf5] px-4 py-10">
			<div className="w-full max-w-md">
				<div className="mb-8 text-center">
					<div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[#0f6b4f] font-black text-white text-xl">
						M
					</div>
					<h1 className="font-black text-3xl text-[#0f6b4f]">
						Medi<span className="text-[#10b981]">Script</span>
					</h1>
					<p className="mt-1 text-[#7a7a8c] text-sm">Create your account</p>
				</div>
				<Card className="border-black/[0.07] bg-white shadow-sm">
					<CardHeader className="pb-2">
						<CardTitle className="text-[#1a1a2e] text-xl">
							Get started
						</CardTitle>
						<CardDescription>
							Choose your role and fill in your details
						</CardDescription>
					</CardHeader>
					<CardContent>
						{/* ROLE SELECTOR */}
						<div className="mb-5 grid grid-cols-3 gap-2">
							{roles.map((r) => (
								<button
									className={`flex flex-col items-center gap-1.5 rounded-xl border-2 p-3 transition ${role === r.value ? r.active : r.border}`}
									key={r.value}
									onClick={() => setRole(r.value)}
									type="button"
								>
									<r.icon
										className={`h-5 w-5 ${role === r.value ? "text-[#0f6b4f]" : "text-muted-foreground"}`}
									/>
									<span
										className={`font-semibold text-xs ${role === r.value ? "text-[#0f6b4f]" : "text-muted-foreground"}`}
									>
										{r.label}
									</span>
									<span className="text-[9px] text-muted-foreground">
										{r.sub}
									</span>
								</button>
							))}
						</div>

						<form className="space-y-4" onSubmit={handleSubmit}>
							<div className="space-y-1.5">
								<Label>Full Name</Label>
								<Input
									onChange={(e) =>
										setForm((p) => ({ ...p, name: e.target.value }))
									}
									placeholder="John Doe"
									required
									value={form.name}
								/>
							</div>
							<div className="space-y-1.5">
								<Label>Email</Label>
								<Input
									onChange={(e) =>
										setForm((p) => ({ ...p, email: e.target.value }))
									}
									placeholder="you@example.com"
									required
									type="email"
									value={form.email}
								/>
							</div>
							<div className="grid grid-cols-2 gap-3">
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
								{role === "patient" && (
									<div className="space-y-1.5">
										<Label>Address</Label>
										<Input
											onChange={(e) =>
												setForm((p) => ({ ...p, address: e.target.value }))
											}
											placeholder="City, State"
											value={form.address}
										/>
									</div>
								)}
								{role === "pharmacist" && (
									<div className="space-y-1.5">
										<Label>
											License No. <span className="text-red-500">*</span>
										</Label>
										<Input
											onChange={(e) =>
												setForm((p) => ({
													...p,
													licenseNumber: e.target.value,
												}))
											}
											placeholder="PH-XXXX-XXXX"
											value={form.licenseNumber}
										/>
									</div>
								)}
								{role === "admin" && (
									<div className="space-y-1.5">
										<Label>Organization</Label>
										<Input
											onChange={(e) =>
												setForm((p) => ({ ...p, address: e.target.value }))
											}
											placeholder="Platform Admin"
											value={form.address}
										/>
									</div>
								)}
							</div>
							<div className="space-y-1.5">
								<Label>Password</Label>
								<div className="relative">
									<Input
										className="pr-10"
										onChange={(e) =>
											setForm((p) => ({ ...p, password: e.target.value }))
										}
										placeholder="Min 8 characters"
										required
										type={showPassword ? "text" : "password"}
										value={form.password}
									/>
									<button
										className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground hover:text-foreground"
										onClick={() => setShowPassword((p) => !p)}
										type="button"
									>
										{showPassword ? (
											<EyeOffIcon className="h-4 w-4" />
										) : (
											<EyeIcon className="h-4 w-4" />
										)}
									</button>
								</div>
							</div>
							<Button
								className="w-full bg-[#0f6b4f] text-white hover:bg-[#1a8a63]"
								disabled={loading}
								type="submit"
							>
								{loading ? (
									<>
										<Loader2Icon className="mr-2 h-4 w-4 animate-spin" />
										Creating account...
									</>
								) : (
									"Create Account"
								)}
							</Button>
						</form>
						<p className="mt-4 text-center text-muted-foreground text-sm">
							Already have an account?{" "}
							<Link
								className="font-medium text-[#0f6b4f] hover:underline"
								href="/login"
							>
								Sign in
							</Link>
						</p>
					</CardContent>
				</Card>
			</div>
		</div>
	);
}
