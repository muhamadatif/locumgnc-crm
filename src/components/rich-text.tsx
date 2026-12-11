"use client";

import { useRef, useState } from "react";
import {
  Bold,
  Italic,
  Link2,
  List,
  ListOrdered,
  RemoveFormatting,
  Underline,
} from "lucide-react";

export function RichText({
  name,
  defaultValue = "",
  placeholder = "Write the vacancy description…",
}: {
  name: string;
  defaultValue?: string;
  placeholder?: string;
}) {
  const editor = useRef<HTMLDivElement>(null);
  const [html, setHtml] = useState(defaultValue);

  function sync() {
    setHtml(editor.current?.innerHTML ?? "");
  }

  function run(command: string, value?: string) {
    editor.current?.focus();
    document.execCommand(command, false, value);
    sync();
  }

  const tools = [
    { label: "Bold", icon: Bold, command: "bold" },
    { label: "Italic", icon: Italic, command: "italic" },
    { label: "Underline", icon: Underline, command: "underline" },
    { label: "Bulleted list", icon: List, command: "insertUnorderedList" },
    { label: "Numbered list", icon: ListOrdered, command: "insertOrderedList" },
  ];

  return (
    <div className="rich">
      <div className="rich-toolbar" role="toolbar" aria-label="Text formatting">
        {tools.map((tool) => (
          <button
            key={tool.command}
            type="button"
            className="rich-btn"
            aria-label={tool.label}
            title={tool.label}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => run(tool.command)}
          >
            <tool.icon size={14} />
          </button>
        ))}
        <span className="rich-divider" />
        <button
          type="button"
          className="rich-btn"
          aria-label="Insert link"
          title="Insert link"
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => {
            const url = window.prompt("Link URL (https://…)");
            if (url) run("createLink", url);
          }}
        >
          <Link2 size={14} />
        </button>
        <button
          type="button"
          className="rich-btn"
          aria-label="Clear formatting"
          title="Clear formatting"
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => run("removeFormat")}
        >
          <RemoveFormatting size={14} />
        </button>
      </div>

      <div
        ref={editor}
        className="rich-area prose"
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        aria-label="Vacancy description"
        data-placeholder={placeholder}
        onInput={sync}
        onBlur={sync}
        dangerouslySetInnerHTML={{ __html: defaultValue }}
      />

      <input type="hidden" name={name} value={html} />
    </div>
  );
}
