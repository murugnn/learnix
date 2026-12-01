"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { BookOpen, Plus, CheckCircle, AlertCircle } from "lucide-react"

interface Subject {
    id: string;
    code: string;
    name: string;
    level: string;
    scheme?: string;
}

export default function AdminSubjectsPage() {
    const [subjects, setSubjects] = useState<Subject[]>([])
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState("")
    const [successMessage, setSuccessMessage] = useState("")

    // Search filters
    const [searchUniCode, setSearchUniCode] = useState("KTU")
    const [searchLevel, setSearchLevel] = useState("")

    // New subject form
    const [showForm, setShowForm] = useState(false)
    const [newUniversity, setNewUniversity] = useState("KTU")
    const [newCode, setNewCode] = useState("")
    const [newName, setNewName] = useState("")
    const [newLevel, setNewLevel] = useState("")
    const [newScheme, setNewScheme] = useState("")
    const [isCreating, setIsCreating] = useState(false)

    const fetchSubjects = async () => {
        if (!searchUniCode || !searchLevel) {
            setError("Please select a university and enter a level.")
            return
        }
        setIsLoading(true)
        setError("")

        try {
            const res = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/subjects?syllabus=${searchUniCode}&level=${searchLevel}`
            )
            if (!res.ok) throw new Error("Failed to fetch subjects")
            const data = await res.json()
            setSubjects(data.subjects || [])
        } catch (err: any) {
            setError(err.message)
        } finally {
            setIsLoading(false)
        }
    }

    const createSubject = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!newCode || !newName || !newLevel || !newUniversity) {
            setError("All required fields must be filled.")
            return
        }

        setIsCreating(true)
        setError("")
        setSuccessMessage("")

        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/admin/subjects`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    university_code: newUniversity,
                    code: newCode,
                    name: newName,
                    level: newLevel,
                    scheme: newScheme,
                }),
            })

            const data = await res.json()
            if (!res.ok) throw new Error(data.error || "Failed to create subject")

            setSuccessMessage(`Subject "${newName}" (${newCode}) created successfully!`)
            setTimeout(() => setSuccessMessage(""), 4000)

            // Reset form
            setNewCode("")
            setNewName("")
            setNewLevel("")
            setNewScheme("")
            setShowForm(false)

            // Refresh if we were searching this level
            if (searchLevel && searchUniCode === newUniversity) {
                fetchSubjects()
            }
        } catch (err: any) {
            setError(err.message)
        } finally {
            setIsCreating(false)
        }
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-foreground">Manage Subjects</h1>
                    <p className="text-muted-foreground mt-1">
                        Browse existing subjects or add new ones for your university
                    </p>
                </div>
                <Button onClick={() => setShowForm(!showForm)} variant={showForm ? "secondary" : "default"}>
                    <Plus className="w-4 h-4 mr-2" />
                    {showForm ? "Cancel" : "Add Subject"}
                </Button>
            </div>

            {/* Error */}
            {error && (
                <div className="flex items-center gap-2 text-sm text-destructive bg-destructive/10 p-4 rounded-lg">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    <span>{error}</span>
                </div>
            )}

            {/* Success */}
            {successMessage && (
                <div className="flex items-center gap-2 text-sm text-green-600 bg-green-500/10 p-4 rounded-lg">
                    <CheckCircle className="w-4 h-4 flex-shrink-0" />
                    <span>{successMessage}</span>
                </div>
            )}

            {/* Add Subject Form */}
            {showForm && (
                <Card className="border-primary/20">
                    <CardHeader>
                        <CardTitle className="text-lg">Add New Subject</CardTitle>
                        <CardDescription>Create a new subject entry. Papers can be uploaded after creation.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={createSubject} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>University / Board *</Label>
                                    <Select value={newUniversity} onValueChange={setNewUniversity}>
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="KTU">KTU</SelectItem>
                                            <SelectItem value="CBSE">CBSE</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label>Semester / Class *</Label>
                                    <Input
                                        placeholder="e.g. S4, 10"
                                        value={newLevel}
                                        onChange={(e) => setNewLevel(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>Subject Code *</Label>
                                    <Input
                                        placeholder="e.g. CST206"
                                        value={newCode}
                                        onChange={(e) => setNewCode(e.target.value)}
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Subject Name *</Label>
                                    <Input
                                        placeholder="e.g. Operating Systems"
                                        value={newName}
                                        onChange={(e) => setNewName(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label>Scheme (optional)</Label>
                                <Input
                                    placeholder="e.g. 2019 Scheme"
                                    value={newScheme}
                                    onChange={(e) => setNewScheme(e.target.value)}
                                />
                            </div>
                            <Button type="submit" disabled={isCreating}>
                                {isCreating ? "Creating..." : "Create Subject"}
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            )}

            {/* Browse Subjects */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-lg">Browse Subjects</CardTitle>
                    <CardDescription>Search for existing subjects by university and level</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex gap-3">
                        <Select value={searchUniCode} onValueChange={setSearchUniCode}>
                            <SelectTrigger className="w-[180px]">
                                <SelectValue placeholder="University" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="KTU">KTU</SelectItem>
                                <SelectItem value="CBSE">CBSE</SelectItem>
                            </SelectContent>
                        </Select>
                        <Input
                            placeholder="Level (e.g. S4, 10)"
                            value={searchLevel}
                            onChange={(e) => setSearchLevel(e.target.value)}
                            className="w-[180px]"
                            onKeyDown={(e) => e.key === "Enter" && fetchSubjects()}
                        />
                        <Button onClick={fetchSubjects} disabled={isLoading}>
                            {isLoading ? "Loading..." : "Search"}
                        </Button>
                    </div>

                    {subjects.length > 0 ? (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Code</TableHead>
                                    <TableHead>Name</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {subjects.map((subject) => (
                                    <TableRow key={subject.code}>
                                        <TableCell>
                                            <Badge variant="secondary" className="font-mono">{subject.code}</Badge>
                                        </TableCell>
                                        <TableCell className="font-medium">{subject.name}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    ) : !isLoading && searchLevel ? (
                        <div className="py-8 text-center text-muted-foreground">
                            <BookOpen className="w-8 h-8 mx-auto mb-2 text-muted-foreground/30" />
                            <p>No subjects found for {searchUniCode} / {searchLevel}</p>
                            <p className="text-xs mt-1">Try a different level or add a new subject.</p>
                        </div>
                    ) : null}
                </CardContent>
            </Card>
        </div>
    )
}
