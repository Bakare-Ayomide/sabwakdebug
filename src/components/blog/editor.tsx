"use client";

import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Image from '@tiptap/extension-image'
import Link from '@tiptap/extension-link'
import { Button } from "@/components/ui/button"
import { 
  Bold, Italic, List, ListOrdered, Quote, 
  Heading2, Heading3, Link as LinkIcon, Image as ImageIcon, 
  Undo, Redo, Strikethrough, Code
} from 'lucide-react'
import { useCallback } from 'react'
import { cn } from "@/lib/utils"

interface EditorProps {
  content: string;
  onChange: (richText: string) => void;
  placeholder?: string;
}

const MenuBar = ({ editor }: { editor: any }) => {
  if (!editor) return null;

  const addImage = useCallback(() => {
    const url = window.prompt('URL of the image:')
    if (url) {
      editor.chain().focus().setImage({ src: url }).run()
    }
  }, [editor])

  const setLink = useCallback(() => {
    const previousUrl = editor.getAttributes('link').href
    const url = window.prompt('URL', previousUrl)
    if (url === null) return
    if (url === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run()
      return
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run()
  }, [editor])

  const Btn = ({ onClick, active, icon: Icon, disabled = false }: any) => (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className={cn(
        "h-8 w-8 rounded-lg transition-colors",
        active && "bg-primary/20 text-primary hover:bg-primary/30"
      )}
      onClick={onClick}
      disabled={disabled}
    >
      <Icon className="h-4 w-4" />
    </Button>
  );

  return (
    <div className="flex flex-wrap items-center gap-1 border-b p-2 bg-muted/20">
      <Btn
        onClick={() => editor.chain().focus().toggleBold().run()}
        active={editor.isActive('bold')}
        icon={Bold}
      />
      <Btn
        onClick={() => editor.chain().focus().toggleItalic().run()}
        active={editor.isActive('italic')}
        icon={Italic}
      />
      <Btn
        onClick={() => editor.chain().focus().toggleStrike().run()}
        active={editor.isActive('strike')}
        icon={Strikethrough}
      />
      
      <div className="w-px h-4 bg-border mx-1" />
      
      <Btn
        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        active={editor.isActive('heading', { level: 2 })}
        icon={Heading2}
      />
      <Btn
        onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
        active={editor.isActive('heading', { level: 3 })}
        icon={Heading3}
      />
      
      <div className="w-px h-4 bg-border mx-1" />
      
      <Btn
        onClick={() => editor.chain().focus().toggleBulletList().run()}
        active={editor.isActive('bulletList')}
        icon={List}
      />
      <Btn
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
        active={editor.isActive('orderedList')}
        icon={ListOrdered}
      />
      <Btn
        onClick={() => editor.chain().focus().toggleBlockquote().run()}
        active={editor.isActive('blockquote')}
        icon={Quote}
      />
      
      <div className="w-px h-4 bg-border mx-1" />
      
      <Btn
        onClick={setLink}
        active={editor.isActive('link')}
        icon={LinkIcon}
      />
      <Btn
        onClick={addImage}
        icon={ImageIcon}
      />
      
      <div className="flex-1" />
      
      <Btn
        onClick={() => editor.chain().focus().undo().run()}
        disabled={!editor.can().undo()}
        icon={Undo}
      />
      <Btn
        onClick={() => editor.chain().focus().redo().run()}
        disabled={!editor.can().redo()}
        icon={Redo}
      />
    </div>
  )
}

export function RichTextEditor({ content, onChange, placeholder = "Write something..." }: EditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Image.configure({
          HTMLAttributes: {
              class: 'rounded-xl max-w-full my-4',
          }
      }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
            class: 'text-primary underline hover:text-primary/80 transition-colors',
        }
      }),
    ],
    content: content,
    editorProps: {
      attributes: {
        class: 'font-serif text-lg leading-relaxed text-foreground/90 prose prose-slate dark:prose-invert focus:outline-none max-w-none min-h-[60vh] p-8 prose-p:mb-6 prose-p:leading-relaxed prose-h2:font-sans prose-h2:text-3xl prose-h2:mt-12 prose-h2:mb-6 prose-blockquote:border-l-primary prose-blockquote:italic prose-blockquote:bg-muted/30 prose-blockquote:p-8 prose-blockquote:rounded-r-2xl',
      },
    },
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
  });

  return (
    <div className="border rounded-xl bg-card overflow-hidden focus-within:ring-2 focus-within:ring-primary/20 transition-all font-sans">
      <MenuBar editor={editor} />
      <EditorContent editor={editor} />
    </div>
  );
}
