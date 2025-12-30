'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function AdminClient() {
    const [uploadStatus, setUploadStatus] = useState('');
    const [isUploading, setIsUploading] = useState(false);
    const [uploadHistory, setUploadHistory] = useState<any[]>([]);

    const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];

        if (!file) return;

        setIsUploading(true);
        setUploadStatus('📤 Uploading and processing PDF...');

        const formData = new FormData();
        formData.append('file', file);

        try {
            const response = await fetch('/api/upload-pdf', {
                method: 'POST',
                body: formData,
            });

            const data = await response.json();

            if (response.ok) {
                setUploadStatus(`✅ Success! Processed ${data.chunks} chunks from "${data.fileName}"`);
                setUploadHistory((prev) => [
                    {
                        fileName: data.fileName,
                        chunks: data.chunks,
                        timestamp: new Date().toLocaleString(),
                    },
                    ...prev,
                ]);
            } else {
                setUploadStatus(`❌ Error: ${data.error}`);
            }
        } catch (error) {
            setUploadStatus(`❌ Failed to upload: ${error}`);
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100 p-4">
            <div className="max-w-4xl mx-auto">
                <div className="bg-white rounded-lg shadow-xl overflow-hidden">
                    {/* Header */}
                    <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-4 sm:p-6 text-center sm:text-left">
                        <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2">
                            🔐 Admin Panel
                        </h1>
                        <p className="text-purple-100 text-sm sm:text-base">
                            Upload company policy documents to the knowledge base
                        </p>
                    </div>

                    {/* Navigation */}
                    <div className="p-4 bg-gray-50 border-b">
                        <Link
                            href="/"
                            className="text-blue-600 hover:text-blue-800 font-medium"
                        >
                            ← Back to Chat
                        </Link>
                    </div>

                    {/* Upload Section */}
                    <div className="p-4 sm:p-8">
                        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 sm:p-8 text-center hover:border-purple-400 transition-colors">
                            <div className="text-4xl sm:text-6xl mb-4">📄</div>
                            <h2 className="text-lg sm:text-xl font-semibold mb-2">Upload Policy Document</h2>
                            <p className="text-gray-600 text-sm sm:text-base mb-6">
                                Upload a PDF file to add it to the company policy knowledge base
                            </p>

                            <label className="block sm:inline-block">
                                <input
                                    type="file"
                                    accept=".pdf"
                                    onChange={handleUpload}
                                    disabled={isUploading}
                                    className="hidden"
                                    id="pdf-upload"
                                />
                                <span className="cursor-pointer inline-flex items-center justify-center w-full sm:w-auto px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:bg-gray-400 disabled:cursor-not-allowed font-medium transition-colors">
                                    {isUploading ? (
                                        <>
                                            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                            </svg>
                                            Processing...
                                        </>
                                    ) : (
                                        <>
                                            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                                            </svg>
                                            Choose PDF File
                                        </>
                                    )}
                                </span>
                            </label>
                        </div>

                        {/* Status Message */}
                        {uploadStatus && (
                            <div className={`mt-6 p-4 rounded-lg ${uploadStatus.includes('✅') ? 'bg-green-50 text-green-800' :
                                uploadStatus.includes('❌') ? 'bg-red-50 text-red-800' :
                                    'bg-blue-50 text-blue-800'
                                }`}>
                                <p className="font-medium">{uploadStatus}</p>
                            </div>
                        )}

                        {/* Upload History */}
                        {uploadHistory.length > 0 && (
                            <div className="mt-8">
                                <h3 className="text-lg font-semibold mb-4">📊 Upload History</h3>
                                <div className="space-y-3">
                                    {uploadHistory.map((item, idx) => (
                                        <div key={idx} className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                                            <div className="flex justify-between items-start">
                                                <div>
                                                    <p className="font-medium text-gray-900">{item.fileName}</p>
                                                    <p className="text-sm text-gray-600 mt-1">
                                                        {item.chunks} chunks processed
                                                    </p>
                                                </div>
                                                <span className="text-xs text-gray-500">{item.timestamp}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Instructions */}
                        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-4 sm:p-6">
                            <h3 className="font-semibold text-blue-900 mb-3">📝 How it works:</h3>
                            <ol className="space-y-3 text-sm text-blue-800">
                                <li className="flex items-start">
                                    <span className="font-bold mr-3 bg-blue-100 w-5 h-5 flex items-center justify-center rounded-full flex-shrink-0">1</span>
                                    <span>Upload your company policy PDF document</span>
                                </li>
                                <li className="flex items-start">
                                    <span className="font-bold mr-3 bg-blue-100 w-5 h-5 flex items-center justify-center rounded-full flex-shrink-0">2</span>
                                    <span>The system extracts text and splits it into chunks</span>
                                </li>
                                <li className="flex items-start">
                                    <span className="font-bold mr-3 bg-blue-100 w-5 h-5 flex items-center justify-center rounded-full flex-shrink-0">3</span>
                                    <span>Gemini AI creates embeddings (1536ndimensional vectors)</span>
                                </li>
                                <li className="flex items-start">
                                    <span className="font-bold mr-3 bg-blue-100 w-5 h-5 flex items-center justify-center rounded-full flex-shrink-0">4</span>
                                    <span>Vectors are stored in Pinecone for fast semantic search</span>
                                </li>
                                <li className="flex items-start">
                                    <span className="font-bold mr-3 bg-blue-100 w-5 h-5 flex items-center justify-center rounded-full flex-shrink-0">5</span>
                                    <span>Users can now chat and ask questions about the policies!</span>
                                </li>
                            </ol>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
