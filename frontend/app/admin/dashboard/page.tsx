"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Building2, FileText, BookOpen, CheckCircle, Clock, AlertTriangle, Upload } from "lucide-react"
import Link from "next/link"

interface University {
    id: string;
    name: string;
    code: string;
    type: string;
}

export default function AdminDashboardPage() {
    const [universities, setUniversities] = useState<University[]>([])
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/admin/universities`)
                if (res.ok) {
                    const data = await res.json()
                    setUniversities(data.universities || [])
                }
            } catch (err) {
                console.error("Failed to fetch universities:", err)
            } finally {
                setIsLoading(false)
            }
        }
        fetchData()
    }, [])

    const quickActions = [
        {
            title: "Upload Paper",
            description: "Upload a new exam paper for OCR processing",
            icon: Upload,
            href: "/admin/upload",
            color: "text-blue-500",
            bg: "bg-blue-500/10",
        },
        {
            title: "Review Papers",
            description: "Review and approve extracted questions",
            icon: CheckCircle,
            href: "/admin/review",
            color: "text-green-500",
            bg: "bg-green-500/10",
        },
        {
            title: "Manage Subjects",
            description: "Add or edit subjects for your university",
            icon: BookOpen,
            href: "/admin/subjects",
            color: "text-purple-500",
            bg: "bg-purple-500/10",
        },
    ]

    return (
        <div className="space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-foreground">Admin Dashboard</h1>
                <p className="text-muted-foreground mt-1">Manage your university&apos;s exam content pipeline</p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card className="border-primary/20">
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                                <Building2 className="w-5 h-5 text-primary" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold">{universities.length}</p>
                                <p className="text-xs text-muted-foreground">Universities</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                                <FileText className="w-5 h-5 text-blue-500" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold">—</p>
                                <p className="text-xs text-muted-foreground">Papers Uploaded</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-green-500/10 flex items-center justify-center">
                                <CheckCircle className="w-5 h-5 text-green-500" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold">—</p>
                                <p className="text-xs text-muted-foreground">Questions Verified</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-amber-500/10 flex items-center justify-center">
                                <Clock className="w-5 h-5 text-amber-500" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold">—</p>
                                <p className="text-xs text-muted-foreground">Pending Review</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Quick Actions */}
            <div>
                <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {quickActions.map((action) => (
                        <Link key={action.title} href={action.href}>
                            <Card className="cursor-pointer hover:shadow-md hover:border-primary/30 transition-all duration-200 hover:-translate-y-0.5 h-full">
                                <CardContent className="pt-6">
                                    <div className="flex items-start gap-4">
                                        <div className={`w-12 h-12 rounded-xl ${action.bg} flex items-center justify-center flex-shrink-0`}>
                                            <action.icon className={`w-6 h-6 ${action.color}`} />
                                        </div>
                                        <div>
                                            <h3 className="font-semibold text-foreground">{action.title}</h3>
                                            <p className="text-sm text-muted-foreground mt-1">{action.description}</p>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </Link>
                    ))}
                </div>
            </div>

            {/* Registered Universities */}
            <div>
                <h2 className="text-lg font-semibold mb-4">Registered Universities</h2>
                {isLoading ? (
                    <Card>
                        <CardContent className="py-8 text-center text-muted-foreground">
                            Loading universities...
                        </CardContent>
                    </Card>
                ) : universities.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {universities.map((uni) => (
                            <Card key={uni.id} className="hover:border-primary/20 transition-colors">
                                <CardContent className="pt-6">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                                            <Building2 className="w-5 h-5 text-primary" />
                                        </div>
                                        <div className="flex-1">
                                            <h3 className="font-semibold text-foreground">{uni.name}</h3>
                                            <div className="flex items-center gap-2 mt-0.5">
                                                <span className="text-xs font-mono bg-muted px-2 py-0.5 rounded">{uni.code}</span>
                                                <span className="text-xs text-muted-foreground capitalize">{uni.type}</span>
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                ) : (
                    <Card>
                        <CardContent className="py-8">
                            <div className="flex flex-col items-center gap-2 text-center">
                                <AlertTriangle className="w-8 h-8 text-amber-500" />
                                <p className="text-sm text-muted-foreground">
                                    No universities found. Make sure Supabase is configured and the schema is set up.
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                )}
            </div>
        </div>
    )
}
