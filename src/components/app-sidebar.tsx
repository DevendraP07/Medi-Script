"use client";
import {
	BellIcon,
	ClipboardListIcon,
	FileTextIcon,
	LayoutDashboardIcon,
	PackageIcon,
	ShieldIcon,
	UserIcon,
	UsersIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NavUser } from "@/components/nav-user";
import {
	Sidebar,
	SidebarContent,
	SidebarFooter,
	SidebarGroup,
	SidebarGroupLabel,
	SidebarHeader,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
} from "@/components/ui/sidebar";

type NavItem = { title: string; url: string; icon: React.ElementType };
type NavGroup = { title: string; items: NavItem[] };

const patientNav: NavGroup[] = [
	{
		title: "Overview",
		items: [
			{
				title: "Dashboard",
				url: "/Patient/dashboard",
				icon: LayoutDashboardIcon,
			},
		],
	},
	{
		title: "Medical",
		items: [
			{
				title: "Prescriptions",
				url: "/Patient/prescriptions",
				icon: FileTextIcon,
			},
			{ title: "My Orders", url: "/Patient/orders", icon: PackageIcon },
		],
	},
	{
		title: "Account",
		items: [
			{ title: "Notifications", url: "/Patient/notifications", icon: BellIcon },
			{ title: "Profile", url: "/Patient/profile", icon: UserIcon },
		],
	},
];

const pharmacistNav: NavGroup[] = [
	{
		title: "Overview",
		items: [
			{
				title: "Dashboard",
				url: "/Pharmacist/dashboard",
				icon: LayoutDashboardIcon,
			},
		],
	},
	{
		title: "Work",
		items: [
			{
				title: "Prescriptions",
				url: "/Pharmacist/prescriptions",
				icon: FileTextIcon,
			},
			{ title: "Orders", url: "/Pharmacist/orders", icon: PackageIcon },
		],
	},
	{
		title: "Account",
		items: [{ title: "Profile", url: "/Pharmacist/profile", icon: UserIcon }],
	},
];

const adminNav: NavGroup[] = [
	{
		title: "Overview",
		items: [
			{
				title: "Dashboard",
				url: "/Admin/dashboard",
				icon: LayoutDashboardIcon,
			},
		],
	},
	{
		title: "Management",
		items: [
			{ title: "Users", url: "/Admin/users", icon: UsersIcon },
			{ title: "Orders", url: "/Admin/orders", icon: PackageIcon },
			{ title: "Reports", url: "/Admin/reports", icon: ClipboardListIcon },
		],
	},
	{
		title: "Account",
		items: [{ title: "Profile", url: "/Admin/profile", icon: UserIcon }],
	},
];

const navByRole: Record<string, NavGroup[]> = {
	patient: patientNav,
	pharmacist: pharmacistNav,
	admin: adminNav,
};

export function AppSidebar({
	user,
}: {
	user: { name: string; email: string; avatar: string; role: string };
}) {
	const pathname = usePathname();
	const nav = navByRole[user.role] ?? patientNav;
	const roleIcon =
		user.role === "admin"
			? ShieldIcon
			: user.role === "pharmacist"
				? FileTextIcon
				: PackageIcon;
	const RoleIcon = roleIcon;
	const dashUrl = `/${user.role.charAt(0).toUpperCase() + user.role.slice(1)}/dashboard`;

	return (
		<Sidebar collapsible="icon">
			<SidebarHeader>
				<SidebarMenu>
					<SidebarMenuItem>
						<SidebarMenuButton asChild size="lg">
							<Link href={dashUrl}>
								<div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0f6b4f] text-white">
									<RoleIcon className="h-4 w-4" />
								</div>
								<div className="grid flex-1 text-left text-sm leading-tight">
									<span className="truncate font-black text-[#0f6b4f]">
										Medi<span className="text-[#10b981]">Script</span>
									</span>
									<span className="truncate text-muted-foreground text-xs capitalize">
										{user.role}
									</span>
								</div>
							</Link>
						</SidebarMenuButton>
					</SidebarMenuItem>
				</SidebarMenu>
			</SidebarHeader>
			<SidebarContent>
				{nav.map((group) => (
					<SidebarGroup key={group.title}>
						<SidebarGroupLabel className="text-[10px] text-muted-foreground/70 uppercase tracking-wider">
							{group.title}
						</SidebarGroupLabel>
						<SidebarMenu>
							{group.items.map((item) => {
								const isActive =
									pathname === item.url || pathname.startsWith(`${item.url}/`);
								return (
									<SidebarMenuItem key={item.title}>
										<SidebarMenuButton
											asChild
											className={
												isActive
													? "bg-[#0f6b4f] text-white hover:bg-[#0f6b4f] hover:text-white"
													: ""
											}
											isActive={isActive}
										>
											<Link href={item.url}>
												<item.icon className="h-4 w-4" />
												<span>{item.title}</span>
											</Link>
										</SidebarMenuButton>
									</SidebarMenuItem>
								);
							})}
						</SidebarMenu>
					</SidebarGroup>
				))}
			</SidebarContent>
			<SidebarFooter>
				<NavUser user={user} />
			</SidebarFooter>
		</Sidebar>
	);
}
