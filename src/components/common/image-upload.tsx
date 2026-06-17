"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Upload, X, ImageIcon, Loader2 } from "lucide-react";
import Image from "next/image";
import { uploadToCloudinary } from "@/app/actions/cloudinary";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface ImageUploadProps {
  value?: string; // Cloudinary Public ID
  onChange: (value: string) => void;
  onRemove: () => void;
  label?: string;
  folder?: string;
  aspectRatio?: "square" | "video" | "banner";
}

export function ImageUpload({
  value,
  onChange,
  onRemove,
  label = "Upload Image",
  folder = "general",
  aspectRatio = "square"
}: ImageUploadProps) {
  const [loading, setLoading] = useState(false);

  const onUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error("File size must be less than 5MB");
      return;
    }

    setLoading(true);
    try {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        const result = await uploadToCloudinary(base64, folder);
        if (result.success && result.publicId) {
          onChange(result.publicId);
          toast.success("Image uploaded successfully");
        } else {
          toast.error(result.error || "Upload failed");
        }
        setLoading(false);
      };
    } catch (error) {
      toast.error("An error occurred during upload");
      setLoading(false);
    }
  };

  const aspectClass = {
    square: "aspect-square",
    video: "aspect-video",
    banner: "aspect-[3/1]"
  }[aspectRatio];

  const cloudinaryUrl = value ? `https://res.cloudinary.com/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload/c_fill,f_auto,q_auto/${value}` : null;

  return (
    <div className="space-y-4 w-full">
      <div 
        className={cn(
          "relative overflow-hidden rounded-2xl border-2 border-dashed border-muted-foreground/20 bg-muted/30 flex flex-col items-center justify-center transition-all hover:border-primary/50 group",
          aspectClass
        )}
      >
        {loading ? (
          <div className="flex flex-col items-center gap-2">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Uploading...</p>
          </div>
        ) : value ? (
          <>
            <Image
              fill
              src={cloudinaryUrl || ""}
              alt="Uploaded image"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                <Button 
                    type="button" 
                    variant="destructive" 
                    size="icon" 
                    className="rounded-full shadow-xl"
                    onClick={onRemove}
                >
                    <X className="h-4 w-4" />
                </Button>
            </div>
          </>
        ) : (
          <label className="cursor-pointer w-full h-full flex flex-col items-center justify-center gap-4">
            <div className="p-4 bg-primary/10 rounded-2xl text-primary group-hover:scale-110 transition-transform">
              <Upload className="h-6 w-6" />
            </div>
            <div className="text-center">
              <p className="text-sm font-bold">{label}</p>
              <p className="text-[10px] uppercase tracking-tighter text-muted-foreground mt-1">PNG, JPG up to 5MB</p>
            </div>
            <input 
              type="file" 
              className="hidden" 
              accept="image/*"
              onChange={onUpload}
              disabled={loading}
            />
          </label>
        )}
      </div>
    </div>
  );
}
