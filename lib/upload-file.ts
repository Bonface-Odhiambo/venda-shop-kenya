import { generateUploadUrl } from "@/actions/s3/presigned-url";

export async function uploadFileToS3(file: File) {
  try {
    console.log(`generating presigned URL for file: ${file.name}`);
    const presignedUrlResponse = await generateUploadUrl({
      filename: file.name,
      contentType: file.type,
      size: file.size,
    });

    console.log(presignedUrlResponse);

    if (!presignedUrlResponse.success) {
      return presignedUrlResponse;
    }

    const response = await fetch(presignedUrlResponse.data.presignedUrl, {
      method: "PUT",
      headers: {
        "Content-Type": file.type || "application/octet-stream",
      },
      body: file,
    });

    console.log(`File upload response: ${response.status}`);

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`Failed to upload file: ${errorText}`);
      return {
        message: "Failed to upload file. HTTP " + response.status,
        success: false,
      };
    }

    // Return proxied URL for display since bucket is private
    const proxiedUrl = `/api/image-proxy?key=${encodeURIComponent(presignedUrlResponse.data.key)}`;

    return {
      message: "File uploaded successfully",
      success: true,
      data: {
        url: proxiedUrl,
        key: presignedUrlResponse.data.key,
        name: file.name,
        sizeBytes: file.size,
      },
    };
  } catch (error) {
    console.error("Error uploading file to S3:", error);
    return {
      message: "Something unexpected happened while uploading the file. Please refresh the page if this issue persists.",
      success: false,
    };
  }
}
