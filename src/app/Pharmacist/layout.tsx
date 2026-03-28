import { redirect } from "next/navigation";
import { AppSidebar } from "@/components/app-sidebar";
import { Separator } from "@/components/ui/separator";
import {
	SidebarInset,
	SidebarProvider,
	SidebarTrigger,
} from "@/components/ui/sidebar";
import { getSession } from "@/server/better-auth/server";

export default async function PharmacistLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	const session = await getSession();
	if (!session?.user) redirect("/login");
	//ts-expect-error — additionalFields
	const role = (session.user.role as string) ?? "pharmacist";
	if (role !== "pharmacist") redirect("/login");
	const user = {
		name: session.user.name,
		email: session.user.email,
		avatar: session.user.image ?? "",
		role,
	};
	return (
		<SidebarProvider>
			<AppSidebar user={user} />
			<SidebarInset>
				<header className="flex h-12 shrink-0 items-center gap-2 border-black/[0.07] border-b bg-white px-4">
					<SidebarTrigger className="-ml-1 text-muted-foreground hover:text-[#0f6b4f]" />
					<Separator
						className="mr-2 data-vertical:h-4 data-vertical:self-auto"
						orientation="vertical"
					/>
					<span className="font-black text-[#0f6b4f] text-sm">
						Medi<span className="text-[#10b981]">Script</span>
					</span>
				</header>
				<main className="flex flex-1 flex-col bg-[#f0faf5] p-6">
					{children}
				</main>
			</SidebarInset>
		</SidebarProvider>
	);
}
