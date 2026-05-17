"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { File, Prisma } from "@prisma/client";
import { Eye, FileText } from "lucide-react";
import { use } from "react";

export default function KycTab({
  documentsPromise,
}: {
  documentsPromise: Prisma.PrismaPromise<File[]>;
}) {
  const kycDocuments = use(documentsPromise);

  function formatFileSize(size: number) {
    if (size < 1024) return `${size} bytes`;
    if (size < 1024 * 1024) return `${(size / 1024).toFixed(2)} KB`;
    return `${(size / (1024 * 1024)).toFixed(2)} MB`;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-foreground">KYC Documents</h2>
          <p className="text-muted-foreground">
            Your shop verification documents
          </p>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {kycDocuments.map((doc) => (
          <Card key={doc.id}>
            <CardContent className="p-6">
              <div className="flex items-center space-x-3 mb-4">
                <FileText className="w-8 h-8 text-primary" />
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-foreground truncate">
                    {doc.title}
                  </h3>
                  <p className="text-sm text-muted-foreground truncate">
                    {doc.name}
                  </p>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Size:</span>
                  <span className="text-foreground">
                    {formatFileSize(doc.sizeBytes)}
                  </span>
                </div>
                <Button variant="outline" size="sm" className="w-full" asChild>
                  <a
                    href={doc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center"
                  >
                    <Eye className="w-4 h-4 mr-2" />
                    View Document
                  </a>
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      {kycDocuments.length === 0 && (
        <Card>
          <CardContent className="text-center py-12">
            <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium text-foreground mb-2">
              No documents uploaded
            </h3>
            <p className="text-muted-foreground mb-4">
              You have not uploaded any KYC documents.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

/*
     <Dialog>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Add Document
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Add KYC Document</DialogTitle>
              <DialogDescription>
                Upload a new verification document for your account.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Document Title</Label>
                <Input
                  id="title"
                  placeholder="e.g., Passport Copy, Business License"
                  value={kycForm.title}
                  onChange={(e) =>
                    setKycForm({ ...kycForm, title: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Document File</Label>
                <FileUpload
                  value={kycForm.files}
                  onValueChange={(files) => setKycForm({ ...kycForm, files })}
                  maxFiles={1}
                  maxSize={10 * 1024 * 1024}
                  accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                  onFileReject={handleFileReject}
                  className="w-full"
                >
                  <FileUploadDropzone>
                    <div className="flex flex-col items-center gap-2 text-center">
                      <div className="flex items-center justify-center rounded-full border p-2.5">
                        <Upload className="w-6 h-6 text-muted-foreground" />
                      </div>
                      <p className="font-medium text-sm">
                        Drag & drop your file here
                      </p>
                      <p className="text-muted-foreground text-xs">
                        Or click to browse (PDF, JPG, PNG, DOC, DOCX up to 10MB)
                      </p>
                    </div>
                    <FileUploadTrigger asChild>
                      <Button variant="outline" size="sm" className="mt-2">
                        Browse Files
                      </Button>
                    </FileUploadTrigger>
                  </FileUploadDropzone>
                  <FileUploadList>
                    {kycForm.files.map((file, index) => (
                      <FileUploadItem key={index} value={file}>
                        <FileUploadItemPreview />
                        <FileUploadItemMetadata />
                        <FileUploadItemDelete asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7"
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </FileUploadItemDelete>
                      </FileUploadItem>
                    ))}
                  </FileUploadList>
                </FileUpload>
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => {
                  setIsKycModalOpen(false);
                  setKycForm({ title: "", files: [] });
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={handleKycSubmit}
                disabled={!kycForm.files.length || !kycForm.title}
              >
                Upload Document
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

*/
