"use client"

import { useState, useRef } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Upload, FileText, CheckCircle, AlertCircle, Loader2, X } from "lucide-react"

interface UploadResult {
    paper_id: string;
    status: string;
    message: string;
}

export default function AdminUploadPage() {
    const [file, setFile] = useState<File | null>(null)
    const [universityCode, setUniversityCode] = useState("")
    const [level, setLevel] = useState("")
    const [subjectCode, setSubjectCode] = useState("")
    const [year, setYear] = useState("")
    const [month, setMonth] = useState("")
    const [isUploading, setIsUploading] = useState(false)
    const [uploadResult, setUploadResult] = useState<UploadResult | null>(null)
    const [error, setError] = useState("")
    const [dragActive, setDragActive] = useState(false)
    const fileInputRef = useRef<HTMLInputElement>(null)

    const handleDrag = (e: React.DragEvent) => {
        e.preventDefault()
        e.stopPropagation()
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true)
        } else if (e.type === "dragleave") {
            setDragActive(false)
        }
    }

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault()
        e.stopPropagation()
        setDragActive(false)
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            setFile(e.dataTransfer.files[0])
        }
    }

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0])
        }
    }

    const clearFile = () => {
        setFile(null)
        if (fileInputRef.current) {
            fileInputRef.current.value = ""
        }
    }

    const handleUpload = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!file || !universityCode || !level || !subjectCode) {
            setError("Please fill in all required fields and select a file.")
            return
        }

        setIsUploading(true)
        setError("")
        setUploadResult(null)

        const formData = new FormData()
        formData.append("file", file)
        formData.append("university_code", universityCode)
        formData.append("level", level)
        formData.append("subject_code", subjectCode)
        if (year) formData.append("year", year)
        if (month) formData.append("month", month)

        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/admin/papers/upload`, {
                method: "POST",
                body: formData,
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.error || "Upload failed")
            }

            setUploadResult(data)
            // Reset form
            clearFile()
            setYear("")
            setMonth("")
        } catch (err: any) {
            setError(err.message || "Upload failed. Check server connection.")
        } finally {
            setIsUploading(false)
        }
    }

    const formatFileSize = (bytes: number) => {
        if (bytes < 1024) return bytes + " B"
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB"
        return (bytes / (1024 * 1024)).toFixed(1) + " MB"
    }

    return (
        <div className="space-y-6 max-w-2xl">
            <div>
                <h1 className="text-3xl font-bold text-foreground">Upload Question Paper</h1>
                <p className="text-muted-foreground mt-1">
                    Upload a scanned PDF or image. The system will automatically extract questions using OCR + AI.
                </p>
            </div>

            <form onSubmit={handleUpload}>
                {/* File Drop Zone */}
                <Card className="mb-6">
                    <CardContent className="pt-6">
                        <div
                            onDragEnter={handleDrag}
                            onDragLeave={handleDrag}
                            onDragOver={handleDrag}
                            onDrop={handleDrop}
                            onClick={() => fileInputRef.current?.click()}
                            className={`
                                relative border-2 border-dashed rounded-xl p-8 text-center cursor-pointer
                                transition-all duration-200
                                ${dragActive
                                    ? "border-primary bg-primary/5 scale-[1.01]"
                                    : file
                                        ? "border-green-500/50 bg-green-500/5"
                                        : "border-border hover:border-primary/50 hover:bg-muted/50"
                                }
                            `}
                        >
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept=".pdf,.png,.jpg,.jpeg,.tiff"
                                onChange={handleFileChange}
                                className="hidden"
                            />

                            {file ? (
                                <div className="flex items-center justify-center gap-3">
                                    <FileText className="w-8 h-8 text-green-500" />
                                    <div className="text-left">
                                        <p className="font-medium text-foreground">{file.name}</p>
                                        <p className="text-sm text-muted-foreground">{formatFileSize(file.size)}</p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={(e) => { e.stopPropagation(); clearFile() }}
                                        className="ml-2 p-1 hover:bg-muted rounded-full transition-colors"
                                    >
                                        <X className="w-4 h-4 text-muted-foreground" />
                                    </button>
                                </div>
                            ) : (
                                <>
                                    <Upload className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
                                    <p className="text-sm font-medium text-foreground">
                                        Drop your question paper here, or click to browse
                                    </p>
                                    <p className="text-xs text-muted-foreground mt-1">
                                        Supports PDF, PNG, JPG, TIFF — Max 20MB
                                    </p>
                                </>
                            )}
                        </div>
                    </CardContent>
                </Card>

                {/* Metadata */}
                <Card className="mb-6">
                    <CardHeader>
                        <CardTitle className="text-lg">Paper Details</CardTitle>
                        <CardDescription>Provide metadata about this question paper</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="university">University / Board *</Label>
                                <Select value={universityCode} onValueChange={setUniversityCode}>
                                    <SelectTrigger id="university">
                                        <SelectValue placeholder="Select..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="KTU">KTU</SelectItem>
                                        <SelectItem value="CBSE">CBSE</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="level">Semester / Class *</Label>
                                <Input
                                    id="level"
                                    placeholder="e.g. S4, 10"
                                    value={level}
                                    onChange={(e) => setLevel(e.target.value)}
                                    required
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="subject-code">Subject Code *</Label>
                            <Input
                                id="subject-code"
                                placeholder="e.g. CST206, SCIENCE"
                                value={subjectCode}
                                onChange={(e) => setSubjectCode(e.target.value)}
                                required
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="year">Year</Label>
                                <Input
                                    id="year"
                                    type="number"
                                    placeholder="e.g. 2024"
                                    value={year}
                                    onChange={(e) => setYear(e.target.value)}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="month">Month</Label>
                                <Select value={month} onValueChange={setMonth}>
                                    <SelectTrigger id="month">
                                        <SelectValue placeholder="Select..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"].map(m => (
                                            <SelectItem key={m} value={m}>{m}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Error */}
                {error && (
                    <div className="flex items-center gap-2 text-sm text-destructive bg-destructive/10 p-4 rounded-lg mb-6">
                        <AlertCircle className="w-4 h-4 flex-shrink-0" />
                        <span>{error}</span>
                    </div>
                )}

                {/* Success */}
                {uploadResult && (
                    <Card className="mb-6 border-green-500/30 bg-green-500/5">
                        <CardContent className="pt-6">
                            <div className="flex items-start gap-3">
                                <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
                                <div>
                                    <p className="font-medium text-foreground">{uploadResult.message}</p>
                                    <p className="text-sm text-muted-foreground mt-1">
                                        Paper ID: <code className="bg-muted px-1.5 py-0.5 rounded text-xs">{uploadResult.paper_id}</code>
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        Status: <span className="text-amber-500 font-medium">{uploadResult.status}</span>
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Submit */}
                <Button type="submit" className="w-full shadow-md" size="lg" disabled={isUploading || !file}>
                    {isUploading ? (
                        <span className="flex items-center gap-2">
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Uploading & Processing...
                        </span>
                    ) : (
                        <span className="flex items-center gap-2">
                            <Upload className="w-4 h-4" />
                            Upload & Start OCR
                        </span>
                    )}
                </Button>
            </form>
        </div>
    )
}
