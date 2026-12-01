"use client"

import { Shield, LayoutDashboard, Upload, FileSearch, BookOpen, Building2, LogOut } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { useAdmin } from "@/contexts/AdminContext"

const navigation = [
    { name: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
    { name: "Upload Papers", href: "/admin/dashboard/upload", icon: Upload },
    { name: "Review Papers", href: "/admin/dashboard/review", icon: FileSearch },
    { name: "Manage Subjects", href: "/admin/dashboard/subjects", icon: BookOpen },
]

export function AdminSidebar() {
    const pathname = usePathname()
    const { admin, adminLogout } = useAdmin()

    return (
        <div className="flex h-full w-64 flex-col bg-sidebar border-r border-sidebar-border">
            {/* Logo */}
            <div className="flex items-center space-x-3 px-6 py-4 border-b border-sidebar-border">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center transition-transform hover:scale-110 duration-200">
                    <Shield className="w-5 h-5 text-primary-foreground" />
                </div>
                <div>
                    <span className="text-xl font-bold text-sidebar-foreground">Learnix</span>
                    <span className="text-xs font-medium text-muted-foreground ml-1.5 bg-primary/10 px-1.5 py-0.5 rounded">Admin</span>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-4 py-6 space-y-2">
                {navigation.map((item) => {
                    const isActive = item.href === "/admin/dashboard"
                        ? pathname === item.href
                        : pathname.startsWith(item.href)
                    return (
                        <Link
                            key={item.name}
                            href={item.href}
                            className={cn(
                                "flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 hover:scale-[1.02]",
                                isActive
                                    ? "bg-primary text-primary-foreground shadow-md"
                                    : "text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground",
                            )}
                        >
                            <item.icon className="w-5 h-5 transition-transform duration-200" />
                            <span>{item.name}</span>
                        </Link>
                    )
                })}
            </nav>

            {/* Footer */}
            <div className="px-4 py-4 border-t border-sidebar-border space-y-3">
                {/* University Badge */}
                <div className="flex items-center space-x-2 px-3 py-2 bg-muted rounded-lg">
                    <Building2 className="w-4 h-4 text-muted-foreground" />
                    <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-foreground truncate">{admin?.name}</p>
                        <p className="text-xs text-muted-foreground truncate">{admin?.university}</p>
                    </div>
                </div>
                <button
                    onClick={adminLogout}
                    className="flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium text-destructive hover:bg-destructive/10 transition-all duration-200 w-full"
                >
                    <LogOut className="w-5 h-5" />
                    <span>Sign Out</span>
                </button>
            </div>
        </div>
    )
}
