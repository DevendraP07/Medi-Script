"use client";
import { SearchIcon, UsersIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { api, type RouterOutputs } from "@/trpc/react";

type User = RouterOutputs["admin"]["getAllUsers"][number];

const ROLE_COLORS: Record<string, string> = {
	patient: "bg-blue-50 text-blue-700",
	pharmacist: "bg-green-50 text-green-700",
	admin: "bg-purple-50 text-purple-700",
};

export default function AdminUsersPage() {
	const utils = api.useUtils();
	const [tab, setTab] = useState("all");
	const [search, setSearch] = useState("");

	const { data: users, isLoading } = api.admin.getAllUsers.useQuery();

	const { mutate: toggleStatus } = api.admin.toggleUserStatus.useMutation({
		onSuccess: () => {
			toast.success("User status updated");
			void utils.admin.getAllUsers.invalidate();
		},
		onError: (err: { message: string }) => toast.error(err.message),
	});

	const filtered = users?.filter((u: User) => {
		const matchesTab = tab === "all" || u.role === tab;
		const matchesSearch =
			u.name.toLowerCase().includes(search.toLowerCase()) ||
			u.email.toLowerCase().includes(search.toLowerCase());
		return matchesTab && matchesSearch;
	});

	return (
		<div className="w-full space-y-6">
			<div>
				<h1 className="font-bold text-3xl text-[#0f6b4f]">Users</h1>
				<p className="mt-1 text-muted-foreground text-sm">
					Manage all registered users and pharmacists
				</p>
			</div>
			<div className="relative">
				<SearchIcon className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
				<Input
					className="bg-white pl-9"
					onChange={(e) => setSearch(e.target.value)}
					placeholder="Search by name or email..."
					value={search}
				/>
			</div>
			<Tabs onValueChange={setTab} value={tab}>
				<TabsList className="border border-black/[0.07] bg-white">
					<TabsTrigger value="all">All</TabsTrigger>
					<TabsTrigger value="patient">Patients</TabsTrigger>
					<TabsTrigger value="pharmacist">Pharmacists</TabsTrigger>
					<TabsTrigger value="admin">Admins</TabsTrigger>
				</TabsList>
			</Tabs>
			<Card className="border-black/[0.07] bg-white">
				<CardHeader className="pb-3">
					<CardTitle className="flex items-center gap-2 font-semibold text-[#1a1a2e] text-base">
						<UsersIcon className="h-4 w-4" /> {filtered?.length ?? 0} User
						{filtered?.length !== 1 ? "s" : ""}
					</CardTitle>
				</CardHeader>
				<CardContent>
					{isLoading ? (
						<div className="space-y-3">
							{[1, 2, 3, 4, 5].map((i) => (
								<Skeleton className="h-16 rounded-lg" key={i} />
							))}
						</div>
					) : !filtered?.length ? (
						<div className="py-12 text-center">
							<UsersIcon className="mx-auto mb-3 h-10 w-10 text-muted-foreground/30" />
							<p className="text-muted-foreground text-sm">No users found</p>
						</div>
					) : (
						<div className="space-y-3">
							{filtered.map((u: User) => (
								<div
									className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-black/[0.05] bg-[#f0faf5] px-4 py-3"
									key={u.id}
								>
									<div className="flex-1">
										<div className="flex flex-wrap items-center gap-2">
											<p className="font-semibold text-[#1a1a2e] text-sm">
												{u.name}
											</p>
											<Badge
												className={`border-0 text-[10px] capitalize ${ROLE_COLORS[u.role] ?? ""}`}
											>
												{u.role}
											</Badge>
											{!u.isActive && (
												<Badge className="border-0 bg-red-50 text-[10px] text-red-600">
													Inactive
												</Badge>
											)}
										</div>
										<p className="text-[#888] text-xs">{u.email}</p>
										{u.phone && (
											<p className="text-[#888] text-xs">{u.phone}</p>
										)}
										{u.licenseNumber && (
											<p className="text-[#888] text-xs">
												License: {u.licenseNumber}
											</p>
										)}
										<p className="text-[#aaa] text-xs">
											Joined{" "}
											{new Date(u.createdAt).toLocaleDateString("en-IN", {
												dateStyle: "medium",
											})}
										</p>
									</div>
									{u.role !== "admin" && (
										<Button
											className={
												u.isActive
													? "border-red-200 text-red-500 hover:bg-red-50"
													: "border-green-200 text-green-600 hover:bg-green-50"
											}
											onClick={() =>
												toggleStatus({ userId: u.id, isActive: !u.isActive })
											}
											size="sm"
											variant="outline"
										>
											{u.isActive ? "Deactivate" : "Activate"}
										</Button>
									)}
								</div>
							))}
						</div>
					)}
				</CardContent>
			</Card>
		</div>
	);
}
