"use client";

import { useEffect, useState } from "react";
import { getAllHeroSlides, createHeroSlide, updateHeroSlide, deleteHeroSlide } from "@/app/actions/hero";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { toast } from "sonner";
import { ImageUpload } from "@/components/common/image-upload";
import { Loader2, Trash2, Plus, GripVertical, Save, Power } from "lucide-react";

export default function AdminHeroPage() {
  const [slides, setSlides] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);

  useEffect(() => {
    fetchSlides();
  }, []);

  async function fetchSlides() {
    setLoading(true);
    const data = await getAllHeroSlides();
    setSlides(data);
    setLoading(false);
  }

  async function handleAddSlide() {
    const res = await createHeroSlide({
      title: "Enter Title",
      subtitle: "Enter Subtitle",
      cloudinaryId: "", // Empty initial ID
    });

    if (res.success) {
      toast.success("Slide skeleton created");
      fetchSlides();
    } else {
      toast.error(res.error || "Failed to add slide");
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Are you sure you want to delete this slide? Both the entry and the image in Cloudinary will be removed.")) return;
    
    const res = await deleteHeroSlide(id);
    if (res.success) {
      toast.success("Slide deleted");
      fetchSlides();
    } else {
      toast.error(res.error || "Delete failed");
    }
  }

  async function handleUpdate(id: string, data: any) {
    setSaving(id);
    const res = await updateHeroSlide(id, data);
    setSaving(null);
    if (res.success) {
      toast.success("Slide updated");
      fetchSlides();
    } else {
      toast.error(res.error || "Update failed");
    }
  }

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center min-h-[400px]">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Hero Carousel Management</h1>
          <p className="text-muted-foreground mt-1">Manage the infinite loop carousel on your home page.</p>
        </div>
        <Button onClick={handleAddSlide} disabled={slides.length >= 5} className="rounded-xl shadow-xl shadow-primary/20">
          <Plus className="h-4 w-4 mr-2" />
          Add Slide
        </Button>
      </div>

      <div className="grid gap-6">
        {slides.map((slide) => (
          <Card key={slide.id} className="overflow-hidden border-none shadow-2xl bg-white/50 backdrop-blur-md">
            <CardContent className="p-0">
              <div className="grid grid-cols-1 md:grid-cols-[300px_1fr] gap-6">
                <div className="p-6 bg-muted/20">
                  <ImageUpload
                    value={slide.cloudinaryId}
                    onChange={(id) => handleUpdate(slide.id, { cloudinaryId: id })}
                    onRemove={() => handleUpdate(slide.id, { cloudinaryId: "" })}
                    label="Hero Image"
                    aspectRatio="banner"
                    folder="hero"
                  />
                  <div className="mt-4 flex gap-2">
                     <Button 
                        variant={slide.isActive ? "default" : "outline"}
                        size="sm"
                        className="w-full rounded-lg"
                        onClick={() => handleUpdate(slide.id, { isActive: !slide.isActive })}
                        disabled={saving === slide.id}
                     >
                        <Power className="h-3 w-3 mr-2" />
                        {slide.isActive ? "Active" : "Disabled"}
                     </Button>
                     <Button
                        variant="destructive"
                        size="icon"
                        className="rounded-lg shrink-0"
                        onClick={() => handleDelete(slide.id)}
                     >
                        <Trash2 className="h-4 w-4" />
                     </Button>
                  </div>
                </div>
                <div className="p-6 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Title</label>
                        <Input 
                            value={slide.title || ""} 
                            onChange={(e) => setSlides(slides.map(s => s.id === slide.id ? {...s, title: e.target.value} : s))}
                            onBlur={() => handleUpdate(slide.id, { title: slide.title })}
                            placeholder="Slide Title"
                            className="rounded-lg"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Subtitle</label>
                        <Input 
                            value={slide.subtitle || ""} 
                             onChange={(e) => setSlides(slides.map(s => s.id === slide.id ? {...s, subtitle: e.target.value} : s))}
                            onBlur={() => handleUpdate(slide.id, { subtitle: slide.subtitle })}
                            placeholder="Slide Subtitle"
                            className="rounded-lg"
                        />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">CTA Text</label>
                        <Input 
                            value={slide.ctaText || ""} 
                            onChange={(e) => setSlides(slides.map(s => s.id === slide.id ? {...s, ctaText: e.target.value} : s))}
                            onBlur={() => handleUpdate(slide.id, { ctaText: slide.ctaText })}
                            placeholder="Shop Now"
                            className="rounded-lg"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">CTA Link</label>
                        <Input 
                            value={slide.ctaLink || ""} 
                            onChange={(e) => setSlides(slides.map(s => s.id === slide.id ? {...s, ctaLink: e.target.value} : s))}
                            onBlur={() => handleUpdate(slide.id, { ctaLink: slide.ctaLink })}
                            placeholder="/products"
                            className="rounded-lg"
                        />
                    </div>
                  </div>

                  <div className="pt-4 border-t border-dashed border-subtle/50 space-y-4">
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-primary">Floating Label</label>
                            <Input 
                                value={slide.floatingLabel || ""} 
                                onChange={(e) => setSlides(slides.map(s => s.id === slide.id ? {...s, floatingLabel: e.target.value} : s))}
                                onBlur={() => handleUpdate(slide.id, { floatingLabel: slide.floatingLabel })}
                                placeholder="e.g. Lab-Verified"
                                className="rounded-lg border-primary/20"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-primary">Floating Metadata</label>
                            <Input 
                                value={slide.floatingMetadata || ""} 
                                onChange={(e) => setSlides(slides.map(s => s.id === slide.id ? {...s, floatingMetadata: e.target.value} : s))}
                                onBlur={() => handleUpdate(slide.id, { floatingMetadata: slide.floatingMetadata })}
                                placeholder="e.g. Protocol #14-B"
                                className="rounded-lg border-primary/20"
                            />
                        </div>
                     </div>
                     <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-widest text-primary">Floating Narrative</label>
                        <Input 
                            value={slide.floatingText || ""} 
                            onChange={(e) => setSlides(slides.map(s => s.id === slide.id ? {...s, floatingText: e.target.value} : s))}
                            onBlur={() => handleUpdate(slide.id, { floatingText: slide.floatingText })}
                            placeholder="e.g. Tertiary-phase extraction methodology ensures maximum bioactive efficacy."
                            className="rounded-lg border-primary/20"
                        />
                     </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}

        {slides.length === 0 && (
          <div className="text-center py-20 bg-muted/20 rounded-3xl border-2 border-dashed flex flex-col items-center gap-4">
            <Plus className="h-10 w-10 text-muted-foreground" />
            <p className="text-muted-foreground font-medium">No hero slides found. Add your first one to get started.</p>
          </div>
        )}
      </div>
    </div>
  );
}
