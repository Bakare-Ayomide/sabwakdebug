"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, X, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Category } from "@/generated/client";
import { createCategory } from "@/app/actions/blog"; 

export function InlineCategoryCreate({ onCreated }: { onCreated: (category: Category) => void }) {
  const [isCreating, setIsCreating] = useState(false);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAddCategory = async () => {
    const trimmedName = name.trim();
    if (!trimmedName) return;

    setLoading(true);
    try {
      const result = await createCategory(trimmedName);
      if (result.success && result.category) {
        if (result.alreadyExisted) {
          toast.info(`"${result.category.name}" already exists. Automatically selected.`);
        } else {
          toast.success("Category created successfully");
        }
        onCreated(result.category);
        setName("");
        setIsCreating(false);
      } else {
        toast.error(result.error || "Failed to create category");
      }
    } catch (error: any) {
      toast.error(error.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      e.stopPropagation();
      handleAddCategory();
    }
  };

  if (!isCreating) {
    return (
      <Button 
        type="button" 
        variant="ghost" 
        size="sm" 
        className="h-8 px-2 text-[10px] font-black uppercase tracking-widest text-primary hover:bg-primary/10"
        onClick={() => setIsCreating(true)}
      >
        <Plus className="w-3 h-3 mr-1" />
        New Category
      </Button>
    );
  }

  return (
    <div className="flex items-center gap-2 animate-in slide-in-from-left-2 duration-300">
      <Input 
        value={name}
        onChange={(e) => setName(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Category name..."
        className="h-8 text-xs rounded-lg w-32 border-primary/20 focus-visible:ring-primary/20"
        autoFocus
      />
      <Button 
        type="button" 
        size="sm" 
        disabled={loading}
        onClick={handleAddCategory}
        className="h-8 px-3 rounded-lg font-bold text-[10px]"
      >
        {loading ? <Loader2 className="h-3 w-3 animate-spin" /> : "ADD"}
      </Button>
      <Button 
        type="button" 
        variant="ghost" 
        size="icon" 
        className="h-8 w-8 rounded-lg"
        onClick={() => setIsCreating(false)}
      >
        <X className="w-3 h-3" />
      </Button>
    </div>
  );
}
