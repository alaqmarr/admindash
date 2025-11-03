"use client";

import { useState } from "react";
import { useDropzone } from "react-dropzone";
import { Image as ImageIcon, UploadCloud, X } from "lucide-react";
import Image from "next/image";
import axios from "axios";
import toast from "react-hot-toast";

interface ImageUploadProps {
  value: string | null | undefined;
  onChange: (url: string) => void;
  onRemove: () => void;
}

export function ImageUpload({ value, onChange, onRemove }: ImageUploadProps) {
  const [isUploading, setIsUploading] = useState(false);

  const onDrop = async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append("file", file);
    formData.append(
      "upload_preset",
      process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET!
    );

    const uploadUrl = `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME!}/image/upload`;

    try {
      const response = await axios.post(uploadUrl, formData);
      onChange(response.data.secure_url);
      toast.success("Image uploaded!");
    } catch (error) {
      console.error("IMAGE_UPLOAD_ERROR", error);
      toast.error("Image upload failed.");
    } finally {
      setIsUploading(false);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [".jpeg", ".jpg", ".png", ".gif"] },
    maxFiles: 1,
  });

  return (
    <div className="w-full">
      {value ? (
        // --- Image Preview ---
        <div className="relative h-64 w-full rounded-md">
          <Image
            src={value}
            alt="Uploaded image"
            layout="fill"
            objectFit="cover"
            className="rounded-md"
          />
          <Button
            type="button"
            variant="destructive"
            size="icon"
            onClick={onRemove}
            className="absolute -right-2 -top-2 z-10 h-6 w-6 rounded-full"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      ) : (
        // --- Dropzone ---
        <div
          {...getRootProps()}
          className={`
            flex h-64 w-full cursor-pointer flex-col items-center justify-center
            rounded-md border-2 border-dashed border-muted-foreground/30
            text-center text-muted-foreground
            transition-colors
            ${isDragActive ? "border-primary bg-primary/10" : ""}
            ${isUploading ? "cursor-wait opacity-50" : ""}
          `}
        >
          <input {...getInputProps()} />
          <UploadCloud className="mb-2 h-10 w-10" />
          <p className="font-semibold">
            {isUploading
              ? "Uploading..."
              : isDragActive
              ? "Drop image here"
              : "Click or drag to upload"}
          </p>
          <p className="text-xs">PNG, JPG, GIF up to 10MB</p>
        </div>
      )}
    </div>
  );
}

// NOTE: You'll need a simple <Button> component from shadcn
// or just use a regular <button> and style it.
// This example assumes you have a shadcn <Button>
import { Button } from "@/components/ui/button";
