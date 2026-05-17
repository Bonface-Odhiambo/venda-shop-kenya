"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  FileText,
  Download,
  ExternalLink,
  X,
  ZoomIn,
  ZoomOut,
  RotateCw,
  Maximize2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Document {
  id: string;
  url: string;
  name: string;
  title: string | null;
  sizeBytes: number;
  uploadedAt: Date;
}

interface DocumentViewerProps {
  documents: Document[];
  trigger?: React.ReactNode;
}

export function DocumentViewer({ documents, trigger }: DocumentViewerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [zoom, setZoom] = useState(100);
  const [rotation, setRotation] = useState(0);

  const currentDoc = documents[currentIndex];

  const handleNext = () => {
    if (currentIndex < documents.length - 1) {
      setCurrentIndex(currentIndex + 1);
      resetView();
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      resetView();
    }
  };

  const resetView = () => {
    setZoom(100);
    setRotation(0);
  };

  const handleZoomIn = () => {
    setZoom((prev) => Math.min(prev + 25, 200));
  };

  const handleZoomOut = () => {
    setZoom((prev) => Math.max(prev - 25, 50));
  };

  const handleRotate = () => {
    setRotation((prev) => (prev + 90) % 360);
  };

  const handleDownload = () => {
    const link = document.createElement("a");
    link.href = currentDoc.url;
    link.download = currentDoc.name;
    link.target = "_blank";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getFileExtension = (filename: string) => {
    return filename.split(".").pop()?.toLowerCase() || "";
  };

  const isImage = (filename: string) => {
    const ext = getFileExtension(filename);
    return ["jpg", "jpeg", "png", "gif", "webp", "svg", "bmp"].includes(ext);
  };

  const isPDF = (filename: string) => {
    return getFileExtension(filename) === "pdf";
  };

  if (documents.length === 0) {
    return null;
  }

  return (
    <>
      {trigger ? (
        <div onClick={() => setIsOpen(true)}>{trigger}</div>
      ) : (
        <Button
          onClick={() => setIsOpen(true)}
          variant="outline"
          className="flex items-center gap-2"
        >
          <FileText className="h-4 w-4" />
          View Documents ({documents.length})
        </Button>
      )}

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-6xl h-[90vh] p-0 gap-0">
          {/* Header */}
          <DialogHeader className="px-6 py-4 border-b bg-gradient-to-r from-blue-50 to-indigo-50">
            <div className="flex items-center justify-between">
              <div className="flex-1 min-w-0">
                <DialogTitle className="text-xl font-semibold truncate">
                  {currentDoc.title || currentDoc.name}
                </DialogTitle>
                <div className="flex items-center gap-3 mt-1">
                  <Badge variant="secondary" className="text-xs">
                    {getFileExtension(currentDoc.name).toUpperCase()}
                  </Badge>
                  <span className="text-xs text-gray-500">
                    {(currentDoc.sizeBytes / 1024).toFixed(1)} KB
                  </span>
                  <span className="text-xs text-gray-500">
                    {new Date(currentDoc.uploadedAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>
          </DialogHeader>

          {/* Toolbar */}
          <div className="flex items-center justify-between px-6 py-3 border-b bg-gray-50">
            <div className="flex items-center gap-2">
              {/* Navigation */}
              {documents.length > 1 && (
                <div className="flex items-center gap-1 mr-4">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handlePrevious}
                    disabled={currentIndex === 0}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <span className="text-sm text-gray-600 px-2">
                    {currentIndex + 1} / {documents.length}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleNext}
                    disabled={currentIndex === documents.length - 1}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              )}

              {/* Zoom Controls */}
              {isImage(currentDoc.name) && (
                <div className="flex items-center gap-1">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleZoomOut}
                    disabled={zoom <= 50}
                  >
                    <ZoomOut className="h-4 w-4" />
                  </Button>
                  <span className="text-sm text-gray-600 px-2 min-w-[60px] text-center">
                    {zoom}%
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleZoomIn}
                    disabled={zoom >= 200}
                  >
                    <ZoomIn className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleRotate}
                    className="ml-2"
                  >
                    <RotateCw className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleDownload}
                className="flex items-center gap-1"
              >
                <Download className="h-4 w-4" />
                Download
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => window.open(currentDoc.url, "_blank")}
                className="flex items-center gap-1"
              >
                <ExternalLink className="h-4 w-4" />
                Open
              </Button>
            </div>
          </div>

          {/* Document Display Area */}
          <div className="flex-1 overflow-auto bg-gray-100 p-6">
            <div className="flex items-center justify-center min-h-full">
              {isImage(currentDoc.name) ? (
                <div
                  className="transition-all duration-200 bg-white shadow-lg rounded-lg overflow-hidden"
                  style={{
                    transform: `scale(${zoom / 100}) rotate(${rotation}deg)`,
                  }}
                >
                  <img
                    src={currentDoc.url}
                    alt={currentDoc.title || currentDoc.name}
                    className="max-w-full h-auto"
                    style={{ maxHeight: "70vh" }}
                  />
                </div>
              ) : isPDF(currentDoc.name) ? (
                <div className="w-full h-full bg-white rounded-lg shadow-lg overflow-hidden">
                  <iframe
                    src={`${currentDoc.url}#toolbar=1&navpanes=1&scrollbar=1`}
                    className="w-full h-full"
                    style={{ minHeight: "600px" }}
                    title={currentDoc.title || currentDoc.name}
                  />
                </div>
              ) : (
                <div className="text-center p-8 bg-white rounded-lg shadow-lg">
                  <FileText className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">
                    Preview not available
                  </h3>
                  <p className="text-gray-600 mb-4">
                    This file type cannot be previewed in the browser.
                  </p>
                  <div className="flex gap-2 justify-center">
                    <Button onClick={handleDownload} variant="outline">
                      <Download className="h-4 w-4 mr-2" />
                      Download
                    </Button>
                    <Button
                      onClick={() => window.open(currentDoc.url, "_blank")}
                      variant="outline"
                    >
                      <ExternalLink className="h-4 w-4 mr-2" />
                      Open in New Tab
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Document List (if multiple) */}
          {documents.length > 1 && (
            <div className="border-t bg-white px-6 py-4">
              <h4 className="text-sm font-semibold mb-3 text-gray-700">
                All Documents
              </h4>
              <div className="flex gap-2 overflow-x-auto pb-2">
                {documents.map((doc, index) => (
                  <button
                    key={doc.id}
                    onClick={() => {
                      setCurrentIndex(index);
                      resetView();
                    }}
                    className={cn(
                      "flex items-center gap-2 px-3 py-2 rounded-lg border transition-all flex-shrink-0",
                      currentIndex === index
                        ? "bg-blue-50 border-blue-300 shadow-sm"
                        : "bg-gray-50 border-gray-200 hover:bg-gray-100"
                    )}
                  >
                    <FileText
                      className={cn(
                        "h-4 w-4",
                        currentIndex === index ? "text-blue-600" : "text-gray-400"
                      )}
                    />
                    <div className="text-left">
                      <p
                        className={cn(
                          "text-xs font-medium truncate max-w-[150px]",
                          currentIndex === index
                            ? "text-blue-900"
                            : "text-gray-700"
                        )}
                      >
                        {doc.title || doc.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {(doc.sizeBytes / 1024).toFixed(1)} KB
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
