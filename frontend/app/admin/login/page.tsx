"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useAdmin } from "@/contexts/AdminContext"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Shield, AlertCircle } from "lucide-react"

export default function AdminLoginPage() {
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [error, setError] = useState("")
    const [isLoading, setIsLoading] = useState(false)
    const router = useRouter()
    const { adminLogin } = useAdmin()

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault()
        setError("")
        setIsLoading(true)

        // Small delay for UX
        await new Promise(resolve => setTimeout(resolve, 500))

        const success = adminLogin(email, password)
        if (success) {
            router.push("/admin/dashboard")
        } else {
            setError("Invalid admin credentials. Please try again.")
        }
        setIsLoading(false)
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 via-background to-accent/5 p-4">
            {/* Background decoration */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/5 rounded-full blur-3xl" />
                <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-accent/5 rounded-full blur-3xl" />
            </div>

            <Card className="w-full max-w-md relative backdrop-blur-sm border-primary/20 shadow-xl">
                <CardHeader className="text-center space-y-4">
                    <div className="flex justify-center">
                        <div className="w-16 h-16 bg-gradient-to-br from-primary to-primary/80 rounded-2xl flex items-center justify-center shadow-lg shadow-primary/25 transition-transform hover:scale-105 duration-300">
                            <Shield className="h-8 w-8 text-primary-foreground" />
                        </div>
                    </div>
                    <div>
                        <CardTitle className="text-2xl font-bold">Admin Portal</CardTitle>
                        <CardDescription className="text-muted-foreground">
                            University Content Management System
                        </CardDescription>
                    </div>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleLogin} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="admin-email">Email</Label>
                            <Input
                                id="admin-email"
                                type="email"
                                placeholder="admin@learnix.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                className="border-primary/20 focus:border-primary"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="admin-password">Password</Label>
                            <Input
                                id="admin-password"
                                type="password"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                className="border-primary/20 focus:border-primary"
                            />
                        </div>
                        {error && (
                            <div className="flex items-center gap-2 text-sm text-destructive bg-destructive/10 p-3 rounded-lg">
                                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                                <span>{error}</span>
                            </div>
                        )}
                        <Button type="submit" className="w-full shadow-md" disabled={isLoading}>
                            {isLoading ? (
                                <span className="flex items-center gap-2">
                                    <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                                    Authenticating...
                                </span>
                            ) : (
                                "Sign In to Admin"
                            )}
                        </Button>
                    </form>

                    {/* Credentials Hint */}
                    <div className="mt-6 p-3 bg-muted/50 rounded-lg border border-border">
                        <p className="text-xs text-muted-foreground text-center font-medium mb-1">Demo Credentials</p>
                        <div className="text-xs text-muted-foreground text-center space-y-0.5">
                            <p>Email: <code className="bg-muted px-1 py-0.5 rounded text-foreground">admin@learnix.com</code></p>
                            <p>Password: <code className="bg-muted px-1 py-0.5 rounded text-foreground">learnix2024</code></p>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
