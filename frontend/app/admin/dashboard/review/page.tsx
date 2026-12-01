"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Search, CheckCircle, Clock, AlertTriangle, FileSearch, Edit2, Save, X } from "lucide-react"

interface Question {
    id: string;
    question_text: string;
    topic: string;
    marks: number;
    module: string;
    is_verified: boolean;
}

interface PaperInfo {
    paper_id: string;
    status: string;
    questions: Question[];
    total: number;
}

export default function AdminReviewPage() {
    const [paperId, setPaperId] = useState("")
    const [paperInfo, setPaperInfo] = useState<PaperInfo | null>(null)
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState("")
    const [editingId, setEditingId] = useState<string | null>(null)
    const [editData, setEditData] = useState<Partial<Question>>({})
    const [successMessage, setSuccessMessage] = useState("")

    const fetchPaper = async () => {
        if (!paperId.trim()) { setError("Please enter a paper ID."); return }
        setIsLoading(true)
        setError("")
        setPaperInfo(null)
        setSuccessMessage("")

        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/admin/papers/${paperId}/questions`)
            const data = await res.json()
            if (!res.ok) throw new Error(data.error || "Paper not found")
            setPaperInfo(data)
        } catch (err: any) {
            setError(err.message)
        } finally {
            setIsLoading(false)
        }
    }

    const startEdit = (question: Question) => {
        setEditingId(question.id)
        setEditData({
            question_text: question.question_text,
            topic: question.topic,
            marks: question.marks,
            module: question.module,
        })
    }

    const cancelEdit = () => {
        setEditingId(null)
        setEditData({})
    }

    const saveEdit = async (questionId: string) => {
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/admin/questions/${questionId}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(editData),
            })
            if (!res.ok) throw new Error("Failed to update question")

            // Refresh the paper data
            setEditingId(null)
            setEditData({})
            await fetchPaper()
            setSuccessMessage("Question updated successfully!")
            setTimeout(() => setSuccessMessage(""), 3000)
        } catch (err: any) {
            setError(err.message)
        }
    }

    const approvePaper = async () => {
        if (!paperId) return
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/admin/papers/${paperId}/approve`, {
                method: "POST",
            })
            const data = await res.json()
            if (!res.ok) throw new Error(data.error || "Approval failed")
            setSuccessMessage(data.message)
            setTimeout(() => setSuccessMessage(""), 4000)
            await fetchPaper()
        } catch (err: any) {
            setError(err.message)
        }
    }

    const getStatusBadge = (status: string) => {
        switch (status) {
            case "completed":
                return <Badge className="bg-green-500/10 text-green-600 border-green-500/20"><CheckCircle className="w-3 h-3 mr-1" /> Completed</Badge>
            case "processing":
                return <Badge className="bg-amber-500/10 text-amber-600 border-amber-500/20"><Clock className="w-3 h-3 mr-1" /> Processing</Badge>
            case "failed":
                return <Badge className="bg-red-500/10 text-red-600 border-red-500/20"><AlertTriangle className="w-3 h-3 mr-1" /> Failed</Badge>
            default:
                return <Badge variant="secondary">{status}</Badge>
        }
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-foreground">Review Papers</h1>
                <p className="text-muted-foreground mt-1">
                    Review and edit OCR-extracted questions, then approve them for students
                </p>
            </div>

            {/* Search Bar */}
            <Card>
                <CardContent className="pt-6">
                    <div className="flex gap-3">
                        <div className="flex-1">
                            <Label htmlFor="paper-id" className="sr-only">Paper ID</Label>
                            <Input
                                id="paper-id"
                                placeholder="Enter paper ID (UUID from upload response)..."
                                value={paperId}
                                onChange={(e) => setPaperId(e.target.value)}
                                onKeyDown={(e) => e.key === "Enter" && fetchPaper()}
                            />
                        </div>
                        <Button onClick={fetchPaper} disabled={isLoading}>
                            {isLoading ? (
                                <span className="flex items-center gap-2">
                                    <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                                    Loading...
                                </span>
                            ) : (
                                <span className="flex items-center gap-2">
                                    <Search className="w-4 h-4" />
                                    Fetch Paper
                                </span>
                            )}
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* Error */}
            {error && (
                <div className="flex items-center gap-2 text-sm text-destructive bg-destructive/10 p-4 rounded-lg">
                    <AlertTriangle className="w-4 h-4 flex-shrink-0" />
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

            {/* Paper Results */}
            {paperInfo && (
                <>
                    {/* Paper Info Header */}
                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <FileSearch className="w-8 h-8 text-primary" />
                                    <div>
                                        <p className="font-medium text-foreground">
                                            Paper <code className="text-xs bg-muted px-1.5 py-0.5 rounded ml-1">{paperInfo.paper_id}</code>
                                        </p>
                                        <div className="flex items-center gap-3 mt-1">
                                            {getStatusBadge(paperInfo.status)}
                                            <span className="text-sm text-muted-foreground">
                                                {paperInfo.total} questions extracted
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                <Button
                                    onClick={approvePaper}
                                    className="bg-green-600 hover:bg-green-700"
                                    disabled={paperInfo.total === 0}
                                >
                                    <CheckCircle className="w-4 h-4 mr-2" />
                                    Approve All
                                </Button>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Questions Table */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Extracted Questions</CardTitle>
                            <CardDescription>
                                Click the edit icon to correct any OCR errors before approving
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            {paperInfo.questions.length > 0 ? (
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead className="w-[40%]">Question</TableHead>
                                            <TableHead>Topic</TableHead>
                                            <TableHead className="text-center">Marks</TableHead>
                                            <TableHead>Module</TableHead>
                                            <TableHead className="text-center">Verified</TableHead>
                                            <TableHead className="text-right">Actions</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {paperInfo.questions.map((q) => (
                                            <TableRow key={q.id}>
                                                {editingId === q.id ? (
                                                    <>
                                                        <TableCell>
                                                            <textarea
                                                                className="w-full p-2 text-sm border rounded-md bg-background min-h-[60px] resize-y"
                                                                value={editData.question_text || ""}
                                                                onChange={(e) => setEditData({ ...editData, question_text: e.target.value })}
                                                            />
                                                        </TableCell>
                                                        <TableCell>
                                                            <Input
                                                                className="text-sm"
                                                                value={editData.topic || ""}
                                                                onChange={(e) => setEditData({ ...editData, topic: e.target.value })}
                                                            />
                                                        </TableCell>
                                                        <TableCell>
                                                            <Input
                                                                className="text-sm text-center w-16 mx-auto"
                                                                type="number"
                                                                value={editData.marks || 0}
                                                                onChange={(e) => setEditData({ ...editData, marks: parseInt(e.target.value) || 0 })}
                                                            />
                                                        </TableCell>
                                                        <TableCell>
                                                            <Input
                                                                className="text-sm"
                                                                value={editData.module || ""}
                                                                onChange={(e) => setEditData({ ...editData, module: e.target.value })}
                                                            />
                                                        </TableCell>
                                                        <TableCell className="text-center">—</TableCell>
                                                        <TableCell className="text-right">
                                                            <div className="flex items-center justify-end gap-1">
                                                                <Button size="sm" variant="ghost" onClick={() => saveEdit(q.id)} className="text-green-600 hover:text-green-700">
                                                                    <Save className="w-4 h-4" />
                                                                </Button>
                                                                <Button size="sm" variant="ghost" onClick={cancelEdit} className="text-muted-foreground">
                                                                    <X className="w-4 h-4" />
                                                                </Button>
                                                            </div>
                                                        </TableCell>
                                                    </>
                                                ) : (
                                                    <>
                                                        <TableCell className="text-sm max-w-[300px]">
                                                            <p className="line-clamp-2">{q.question_text}</p>
                                                        </TableCell>
                                                        <TableCell>
                                                            <Badge variant="secondary" className="text-xs">{q.topic}</Badge>
                                                        </TableCell>
                                                        <TableCell className="text-center font-medium">{q.marks}</TableCell>
                                                        <TableCell className="text-sm text-muted-foreground">{q.module}</TableCell>
                                                        <TableCell className="text-center">
                                                            {q.is_verified
                                                                ? <CheckCircle className="w-4 h-4 text-green-500 mx-auto" />
                                                                : <Clock className="w-4 h-4 text-amber-500 mx-auto" />
                                                            }
                                                        </TableCell>
                                                        <TableCell className="text-right">
                                                            <Button size="sm" variant="ghost" onClick={() => startEdit(q)} className="text-muted-foreground hover:text-foreground">
                                                                <Edit2 className="w-4 h-4" />
                                                            </Button>
                                                        </TableCell>
                                                    </>
                                                )}
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            ) : (
                                <div className="py-8 text-center text-muted-foreground">
                                    <FileSearch className="w-8 h-8 mx-auto mb-2 text-muted-foreground/50" />
                                    <p>No questions found for this paper.</p>
                                    <p className="text-xs mt-1">The paper may still be processing. Check the status above.</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </>
            )}

            {/* Empty state */}
            {!paperInfo && !error && !isLoading && (
                <Card>
                    <CardContent className="py-12">
                        <div className="text-center text-muted-foreground">
                            <FileSearch className="w-12 h-12 mx-auto mb-3 text-muted-foreground/30" />
                            <p className="font-medium">No paper loaded</p>
                            <p className="text-sm mt-1">Enter a paper ID above to review its extracted questions</p>
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    )
}
