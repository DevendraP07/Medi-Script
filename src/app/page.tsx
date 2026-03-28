import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function LandingPage() {
	const navLinks = [
		{ label: "How it works", href: "#how" },
		{ label: "Features", href: "#features" },
		{ label: "For Pharmacists", href: "#pharmacists" },
	];
	const footerLinks = ["Privacy", "Terms", "Support", "Contact"];

	return (
		<div className="min-h-screen bg-white font-sans">
			{/* ── NAV ── */}
			<nav className="sticky top-0 z-50 border-black/[0.06] border-b bg-white/95 backdrop-blur-md">
				<div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
					<Link className="flex items-center gap-2.5" href="/">
						<div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0f6b4f] font-black text-sm text-white">
							M
						</div>
						<span className="font-black text-[#0f6b4f] text-lg">
							Medi<span className="text-[#10b981]">Script</span>
						</span>
					</Link>
					<ul className="hidden items-center gap-8 md:flex">
						{navLinks.map((item) => (
							<li key={item.label}>
								<a
									className="font-medium text-[#555] text-sm transition hover:text-[#0f6b4f]"
									href={item.href}
								>
									{item.label}
								</a>
							</li>
						))}
					</ul>
					<div className="flex items-center gap-2.5">
						<Button
							asChild
							className="border-black/10 text-[#0f6b4f]"
							size="sm"
							variant="outline"
						>
							<Link href="/login">Log in</Link>
						</Button>
						<Button
							asChild
							className="bg-[#0f6b4f] text-white hover:bg-[#1a8a63]"
							size="sm"
						>
							<Link href="/register">Get started</Link>
						</Button>
					</div>
				</div>
			</nav>

			{/* ── HERO ── */}
			<section className="relative overflow-hidden bg-[#f0faf5]">
				<div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(15,107,79,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(15,107,79,0.04)_1px,transparent_1px)] bg-[size:48px_48px]" />
				<div className="relative mx-auto max-w-7xl px-6 py-20 md:py-28">
					<div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
						<div className="max-w-xl">
							<div className="mb-5 inline-flex items-center gap-2 rounded-full bg-[#0f6b4f]/10 px-4 py-1.5 font-semibold text-[#0f6b4f] text-xs">
								<span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#10b981]" />
								Secure · Verified · Delivered
							</div>
							<h1 className="mb-6 font-black text-[#0a1f15] text-[3.25rem] leading-[1.05] tracking-tight md:text-[4rem]">
								Your prescriptions,
								<br />
								<span className="text-[#10b981]">delivered safely.</span>
							</h1>
							<p className="mb-8 text-[#555] text-lg leading-relaxed">
								Upload your prescription, get it verified by a licensed
								pharmacist, and have your medicines delivered to your door — all
								in one secure platform.
							</p>
							<div className="flex flex-wrap gap-3">
								<Button
									asChild
									className="bg-[#0f6b4f] px-8 text-white hover:bg-[#1a8a63]"
									size="lg"
								>
									<Link href="/register">Upload Prescription</Link>
								</Button>
								<Button
									asChild
									className="border-black/15 px-8 text-[#0f6b4f]"
									size="lg"
									variant="outline"
								>
									<a href="#how">How it works →</a>
								</Button>
							</div>
							<div className="mt-10 flex flex-wrap gap-6 text-[#777] text-sm">
								{[
									"Licensed pharmacists",
									"Secure file storage",
									"Real-time tracking",
								].map((t) => (
									<span className="flex items-center gap-1.5" key={t}>
										<span className="text-[#10b981]">✓</span> {t}
									</span>
								))}
							</div>
						</div>

						{/* Preview card */}
						<div className="relative lg:pl-8">
							<div className="rounded-2xl border border-black/[0.08] bg-white shadow-2xl shadow-[#0f6b4f]/10">
								<div className="flex items-center gap-2 border-black/[0.06] border-b px-5 py-3.5">
									<span className="h-3 w-3 rounded-full bg-red-400" />
									<span className="h-3 w-3 rounded-full bg-yellow-400" />
									<span className="h-3 w-3 rounded-full bg-green-400" />
									<span className="ml-4 rounded-md bg-[#f0faf5] px-3 py-1 text-[#888] text-[11px]">
										mediscript.app/Patient/dashboard
									</span>
								</div>
								<div className="p-5">
									<div className="mb-4 flex items-center justify-between">
										<div>
											<p className="font-bold text-[#0a1f15] text-sm">
												Good morning, Priya 👋
											</p>
											<p className="text-[#888] text-xs">
												Your health dashboard
											</p>
										</div>
										<div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0f6b4f] font-black text-white text-xs">
											P
										</div>
									</div>
									<div className="mb-4 grid grid-cols-3 gap-2">
										{[
											{
												label: "Prescriptions",
												value: "3",
												color: "text-[#0f6b4f]",
												bg: "bg-[#0f6b4f]/10",
											},
											{
												label: "Orders",
												value: "2",
												color: "text-blue-600",
												bg: "bg-blue-50",
											},
											{
												label: "Delivered",
												value: "1",
												color: "text-green-600",
												bg: "bg-green-50",
											},
										].map((s) => (
											<div className={`rounded-xl ${s.bg} p-3`} key={s.label}>
												<p className="text-[#666] text-[10px]">{s.label}</p>
												<p className={`mt-1 font-black text-xl ${s.color}`}>
													{s.value}
												</p>
											</div>
										))}
									</div>
									<p className="mb-2 font-semibold text-[#0a1f15] text-xs uppercase tracking-wider">
										Recent Orders
									</p>
									<div className="space-y-2">
										{[
											{
												ref: "ORD-001",
												med: "Metformin 500mg",
												status: "Delivered",
												badge: "bg-green-50 text-green-700",
											},
											{
												ref: "ORD-002",
												med: "Atorvastatin 10mg",
												status: "Processing",
												badge: "bg-blue-50 text-blue-700",
											},
											{
												ref: "ORD-003",
												med: "Lisinopril 5mg",
												status: "Pending",
												badge: "bg-yellow-50 text-yellow-700",
											},
										].map((o) => (
											<div
												className="flex items-center justify-between rounded-lg bg-[#f0faf5] px-3 py-2"
												key={o.ref}
											>
												<div>
													<p className="font-semibold text-[#0a1f15] text-[11px]">
														{o.med}
													</p>
													<p className="text-[#888] text-[10px]">{o.ref}</p>
												</div>
												<span
													className={`rounded-full px-2 py-0.5 font-medium text-[9px] ${o.badge}`}
												>
													{o.status}
												</span>
											</div>
										))}
									</div>
								</div>
							</div>
							<div className="absolute top-14 -right-3 z-10 w-52 rounded-xl border border-black/[0.07] bg-white p-3 shadow-lg">
								<div className="flex items-start gap-2">
									<div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-green-100 font-bold text-[10px] text-green-700">
										✓
									</div>
									<div>
										<p className="font-semibold text-[#0a1f15] text-[11px]">
											Prescription Approved!
										</p>
										<p className="text-[#888] text-[10px]">
											Dr. Sharma · 2 medicines
										</p>
										<p className="mt-1 text-[#aaa] text-[9px]">Just now</p>
									</div>
								</div>
							</div>
						</div>
					</div>
				</div>
			</section>

			{/* ── HOW IT WORKS ── */}
			<section className="mx-auto max-w-7xl px-6 py-24" id="how">
				<div className="mb-14 text-center">
					<p className="mb-3 font-semibold text-[#10b981] text-xs uppercase tracking-widest">
						How it works
					</p>
					<h2 className="font-black text-4xl text-[#0a1f15]">
						From prescription to delivery
					</h2>
					<p className="mx-auto mt-4 max-w-lg text-[#666] text-base">
						Simple, secure, and fast — get your medicines without leaving home.
					</p>
				</div>
				<div className="relative grid grid-cols-1 gap-6 md:grid-cols-4">
					<div className="absolute top-10 right-0 left-0 hidden h-px bg-gradient-to-r from-transparent via-[#0f6b4f]/20 to-transparent md:block" />
					{[
						{
							num: "1",
							icon: "📄",
							title: "Upload Prescription",
							desc: "Securely upload your prescription in JPG, PNG or PDF format.",
						},
						{
							num: "2",
							icon: "🔬",
							title: "Pharmacist Verifies",
							desc: "A licensed pharmacist reviews and approves your prescription.",
						},
						{
							num: "3",
							icon: "💊",
							title: "Place Your Order",
							desc: "Select medicines, choose delivery address and payment method.",
						},
						{
							num: "4",
							icon: "🚚",
							title: "Get it Delivered",
							desc: "Track your order in real time and receive medicines at your door.",
						},
					].map((s) => (
						<div
							className="relative flex flex-col items-center px-4 text-center"
							key={s.num}
						>
							<div className="relative z-10 mb-5 flex h-20 w-20 items-center justify-center rounded-2xl border-2 border-[#0f6b4f]/15 bg-white text-3xl shadow-md">
								{s.icon}
								<span className="absolute -top-2.5 -right-2.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#0f6b4f] font-black text-[10px] text-white">
									{s.num}
								</span>
							</div>
							<p className="mb-1 font-bold text-[#0a1f15] text-sm">{s.title}</p>
							<p className="text-[#666] text-sm leading-relaxed">{s.desc}</p>
						</div>
					))}
				</div>
			</section>

			{/* ── FEATURES ── */}
			<section className="bg-[#f0faf5] py-24" id="features">
				<div className="mx-auto max-w-7xl px-6">
					<div className="mb-14 text-center">
						<p className="mb-3 font-semibold text-[#10b981] text-xs uppercase tracking-widest">
							Features
						</p>
						<h2 className="font-black text-4xl text-[#0a1f15]">
							Everything you need, securely
						</h2>
					</div>
					<div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
						{[
							{
								icon: "🔒",
								title: "Secure Uploads",
								desc: "Prescriptions stored with encryption. Only verified pharmacists can access them.",
								tag: "Security",
								tagColor: "bg-green-100 text-green-700",
							},
							{
								icon: "⚡",
								title: "Fast Verification",
								desc: "Licensed pharmacists review prescriptions quickly to minimize wait time.",
								tag: "Speed",
								tagColor: "bg-blue-100 text-blue-700",
							},
							{
								icon: "📦",
								title: "Order Tracking",
								desc: "Real-time updates from Pending to Delivered. Always know where your order is.",
								tag: "Tracking",
								tagColor: "bg-purple-100 text-purple-700",
							},
							{
								icon: "🔔",
								title: "Smart Notifications",
								desc: "Get instant alerts when prescriptions are approved, rejected, or order status changes.",
								tag: "Alerts",
								tagColor: "bg-amber-100 text-amber-700",
							},
							{
								icon: "📋",
								title: "Prescription History",
								desc: "All your uploads in one place. Re-order from past prescriptions anytime.",
								tag: "History",
								tagColor: "bg-pink-100 text-pink-700",
							},
							{
								icon: "💳",
								title: "Flexible Payment",
								desc: "Pay online or cash on delivery — whichever is convenient for you.",
								tag: "Payments",
								tagColor: "bg-teal-100 text-teal-700",
							},
						].map((f) => (
							<div
								className="rounded-2xl border border-black/[0.07] bg-white p-6 transition hover:-translate-y-0.5 hover:shadow-md"
								key={f.title}
							>
								<div className="mb-3 flex items-start justify-between">
									<div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f0faf5] text-2xl">
										{f.icon}
									</div>
									<span
										className={`rounded-full px-2.5 py-1 font-semibold text-[11px] ${f.tagColor}`}
									>
										{f.tag}
									</span>
								</div>
								<h3 className="mb-1.5 font-bold text-[#0a1f15] text-base">
									{f.title}
								</h3>
								<p className="text-[#666] text-sm leading-relaxed">{f.desc}</p>
							</div>
						))}
					</div>
				</div>
			</section>

			{/* ── ROLES ── */}
			<section className="mx-auto max-w-7xl px-6 py-24" id="pharmacists">
				<div className="mb-14 text-center">
					<p className="mb-3 font-semibold text-[#10b981] text-xs uppercase tracking-widest">
						Three roles, one platform
					</p>
					<h2 className="font-black text-4xl text-[#0a1f15]">
						Built for patients, pharmacists & admins
					</h2>
				</div>
				<div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
					{[
						{
							color: "bg-[#0f6b4f]",
							textColor: "text-white",
							badge: "bg-white/10",
							badgeText: "🏥 For Patients",
							title: "Order medicines from home",
							desc: "Upload prescriptions, place orders, track delivery and manage your health records all in one place.",
							items: [
								"Upload prescriptions (PDF/Image)",
								"Place orders with delivery address",
								"Real-time order tracking",
								"Download receipts & history",
								"Get instant notifications",
							],
							btn: "bg-white text-[#0f6b4f]",
							btnText: "Register as Patient",
						},
						{
							color: "bg-white border-2 border-[#10b981]/30",
							textColor: "text-[#0a1f15]",
							badge: "bg-[#10b981]/10",
							badgeText: "💊 For Pharmacists",
							title: "Verify & process orders",
							desc: "Review prescriptions, approve or reject with reasons, update order status and manage medicine delivery.",
							items: [
								"View & verify prescriptions",
								"Approve or reject with reason",
								"Update order status",
								"Manage medicine orders",
								"Communicate with patients",
							],
							btn: "bg-[#0f6b4f] text-white",
							btnText: "Register as Pharmacist",
						},
						{
							color: "bg-[#f0faf5] border-2 border-[#0f6b4f]/20",
							textColor: "text-[#0a1f15]",
							badge: "bg-[#0f6b4f]/10",
							badgeText: "⚙️ For Admins",
							title: "Manage the platform",
							desc: "Oversee all users, monitor orders and prescriptions, generate reports and ensure platform compliance.",
							items: [
								"Manage users & pharmacists",
								"Monitor all orders",
								"Generate reports",
								"Activate/deactivate accounts",
								"Platform analytics",
							],
							btn: "bg-[#0f6b4f] text-white",
							btnText: "Admin Login",
						},
					].map((card) => (
						<div
							className={`relative overflow-hidden rounded-3xl p-8 ${card.color}`}
							key={card.badgeText}
						>
							<div className="relative z-10">
								<span
									className={`mb-4 inline-block rounded-full px-3 py-1 font-semibold text-xs ${card.badge} ${card.textColor}`}
								>
									{card.badgeText}
								</span>
								<h3 className={`mb-3 font-black text-2xl ${card.textColor}`}>
									{card.title}
								</h3>
								<p
									className={`mb-6 text-sm leading-relaxed ${card.color === "bg-[#0f6b4f]" ? "text-white/70" : "text-[#555]"}`}
								>
									{card.desc}
								</p>
								<ul className="mb-6 space-y-2">
									{card.items.map((item) => (
										<li
											className={`flex items-center gap-2.5 text-sm ${card.color === "bg-[#0f6b4f]" ? "text-white/85" : "text-[#444]"}`}
											key={item}
										>
											<span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#10b981] font-black text-[9px] text-white">
												✓
											</span>
											{item}
										</li>
									))}
								</ul>
								<Button
									asChild
									className={`${card.btn} font-semibold`}
									size="sm"
								>
									<Link href="/register">{card.btnText}</Link>
								</Button>
							</div>
						</div>
					))}
				</div>
			</section>

			{/* ── CTA ── */}
			<section className="relative overflow-hidden bg-[#0a1f15] py-28 text-center">
				<div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:40px_40px]" />
				<div className="relative z-10 mx-auto max-w-2xl px-6">
					<div className="mb-6 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 font-semibold text-white/80 text-xs">
						💊 &nbsp;Trusted by patients across the country
					</div>
					<h2 className="mb-5 font-black text-5xl text-white leading-tight">
						Get your medicines
						<br />
						the safe way
					</h2>
					<p className="mb-10 text-lg text-white/60 leading-relaxed">
						No more standing in queues. Upload your prescription and let us
						handle the rest.
					</p>
					<div className="flex flex-wrap justify-center gap-3.5">
						<Button
							asChild
							className="bg-[#10b981] px-10 text-white hover:bg-[#0f6b4f]"
							size="lg"
						>
							<Link href="/register">Get started free</Link>
						</Button>
						<Button
							asChild
							className="border-white/20 bg-transparent px-10 text-white hover:bg-white/[0.08]"
							size="lg"
							variant="outline"
						>
							<Link href="/login">Sign in</Link>
						</Button>
					</div>
					<p className="mt-6 text-sm text-white/40">
						Secure · Licensed · Compliant
					</p>
				</div>
			</section>

			{/* ── FOOTER ── */}
			<footer className="bg-[#080f0a] px-6 py-12">
				<div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-5">
					<div className="flex items-center gap-2.5">
						<div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#10b981] font-black text-white text-xs">
							M
						</div>
						<span className="font-black text-lg text-white">
							Medi<span className="text-[#10b981]">Script</span>
						</span>
					</div>
					<div className="flex gap-6">
						{footerLinks.map((l) => (
							<a
								className="text-sm text-white/40 transition hover:text-white"
								href="/"
								key={l}
							>
								{l}
							</a>
						))}
					</div>
					<p className="text-sm text-white/30">
						&copy; 2025 MediScript. All rights reserved.
					</p>
				</div>
			</footer>
		</div>
	);
}
