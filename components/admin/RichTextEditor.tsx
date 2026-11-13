"use client";

import Image from "@tiptap/extension-image";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useRef, useState } from "react";

type Props = { name: string; initialHtml: string; uploadImage: (fd: FormData) => Promise<{ url?: string; error?: string }> };

/**
 * Editor artikel (Tiptap). Hasil HTML dikirim lewat input tersembunyi `name`
 * dan selalu disanitasi lagi di server sebelum disimpan.
 */
export function RichTextEditor({ name, initialHtml, uploadImage }: Props) {
  const [html, setHtml] = useState(initialHtml);
  const [msg, setMsg] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3, 4] }, code: false, codeBlock: false, link: { openOnClick: false, autolink: true } }),
      Image,
    ],
    content: initialHtml,
    editorProps: { attributes: { class: "article-body min-h-[420px] px-5 py-4 focus:outline-none", "aria-label": "Isi artikel" } },
    onUpdate: ({ editor }) => setHtml(editor.getHTML()),
  });

  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => e && ({
      h2: e.isActive("heading", { level: 2 }), h3: e.isActive("heading", { level: 3 }), bold: e.isActive("bold"), italic: e.isActive("italic"),
      ul: e.isActive("bulletList"), ol: e.isActive("orderedList"), quote: e.isActive("blockquote"), link: e.isActive("link"),
    }),
  });

  // Input tersembunyi selalu ada agar isi tidak hilang meski editor belum siap.
  if (!editor || !s) return <><div className="min-h-[480px] animate-pulse rounded-xl border border-line bg-white" /><input type="hidden" name={name} value={html} /></>;
  const chain = () => editor.chain().focus();

  const setLink = () => {
    const prev = editor.getAttributes("link").href as string | undefined;
    const url = window.prompt("URL tautan (kosongkan untuk menghapus)", prev ?? "https://");
    if (url === null) return;
    if (!url.trim()) chain().extendMarkRange("link").unsetLink().run();
    else if (/^(https?:\/\/|\/|mailto:)/.test(url.trim())) chain().extendMarkRange("link").setLink({ href: url.trim() }).run();
    else setMsg("URL harus diawali https://, / atau mailto:");
  };

  const onFile = async (f: File | undefined) => {
    if (!f) return;
    const alt = window.prompt("Teks alternatif gambar (deskripsikan isi gambar)", "") ?? "";
    setMsg("Mengunggah gambar…");
    const fd = new FormData();
    fd.set("image", f);
    const r = await uploadImage(fd);
    if (r.url) { chain().setImage({ src: r.url, alt }).run(); setMsg(null); } else setMsg(r.error ?? "Gagal mengunggah");
    if (fileRef.current) fileRef.current.value = "";
  };

  const btns: [string, boolean, () => void][] = [
    ["Judul", s.h2, () => chain().toggleHeading({ level: 2 }).run()],
    ["Subjudul", s.h3, () => chain().toggleHeading({ level: 3 }).run()],
    ["Tebal", s.bold, () => chain().toggleBold().run()],
    ["Miring", s.italic, () => chain().toggleItalic().run()],
    ["Daftar", s.ul, () => chain().toggleBulletList().run()],
    ["Daftar bernomor", s.ol, () => chain().toggleOrderedList().run()],
    ["Kutipan", s.quote, () => chain().toggleBlockquote().run()],
    ["Tautan", s.link, setLink],
  ];

  return (
    <div>
      <span className="text-sm font-medium">Isi artikel</span>
      <div className="mt-1.5 overflow-hidden rounded-xl border border-line bg-white focus-within:ring-2 focus-within:ring-forest">
        <div role="toolbar" aria-label="Format teks" className="flex flex-wrap gap-1 border-b border-line bg-ivory p-2">
          {btns.map(([label, active, run]) => (
            <button key={label} type="button" onClick={run} aria-pressed={active} className={`min-h-9 rounded-md px-3 text-sm ${active ? "bg-forest text-ivory" : "hover:bg-soft-sage"}`}>{label}</button>
          ))}
          <button type="button" onClick={() => fileRef.current?.click()} className="min-h-9 rounded-md px-3 text-sm hover:bg-soft-sage">Gambar</button>
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => onFile(e.target.files?.[0])} />
          <span className="mx-1 w-px bg-line" aria-hidden />
          <button type="button" onClick={() => chain().undo().run()} className="min-h-9 rounded-md px-3 text-sm hover:bg-soft-sage">Urungkan</button>
          <button type="button" onClick={() => chain().redo().run()} className="min-h-9 rounded-md px-3 text-sm hover:bg-soft-sage">Ulangi</button>
        </div>
        <EditorContent editor={editor} />
      </div>
      <p className="mt-1.5 text-xs text-muted">&quot;Subjudul&quot; dipakai sebagai langkah/poin pada tata letak Langkah dan Nilai. Gambar: JPG, PNG, atau WebP maks 5 MB.</p>
      {msg && <p role="status" className="mt-1 text-xs text-error">{msg}</p>}
      <input type="hidden" name={name} value={html} />
    </div>
  );
}
