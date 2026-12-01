"use client"

import React, { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAdmin } from "@/contexts/AdminContext"
import { AdminSidebar } from "@/components/admin-sidebar"
import { LoadingSpinner } from "@/components/ui/loading-spinner"

export default function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
    const { isAdminAuthenticated } = useAdmin()
    const router = useRouter()
    const [isClient, setIsClient] = useState(false)

    useEffect(() => {
        setIsClient(true)
    }, [])

    useEffect(() => {
        if (isClient && !isAdminAuthenticated) {
            router.replace("/admin/login")
        }
    }, [isAdminAuthenticated, isClient, router])

    if (!isClient || !isAdminAuthenticated) {
        return (
            <div className="flex h-screen items-center justify-center bg-background">
                <LoadingSpinner size="lg" />
            </div>
        )
    }

    return (
        <div className="flex h-screen bg-background">
            <AdminSidebar />
            <div className="flex-1 flex flex-col overflow-hidden">
                {/* Admin Header Bar */}
                <header className="flex h-14 shrink-0 items-center justify-between border-b bg-background px-6">
                    <h2 className="text-sm font-medium text-muted-foreground">University Content Management</h2>
                    <div className="flex items-center gap-2">
                        <span className="text-xs px-2 py-1 bg-primary/10 text-primary rounded-full font-medium">
                            Connected to API
                        </span>
                    </div>
                </header>
                <main className="flex-1 overflow-y-auto p-6">{children}</main>
            </div>
        </div>
    )
}
