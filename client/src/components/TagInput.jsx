import { useState } from "react";
import { CloseIcon } from "./Icons.jsx";

// Type a tag and press Enter or comma to add it
export default function TagInput({ tags, setTags, max = 5 }) {
  const [text, setText] = useState("");
  const [warning, setWarning] = useState("");

  const addTag = () => {
    const tag = text.trim().toLowerCase().replace(/[^a-z0-9-]/g, "");
    if (!tag) return;
    if (tags.includes(tag)) setWarning("That tag is already added");
    else if (tags.length >= max) setWarning(`You can add up to ${max} tags`);
    else if (tag.length > 20) setWarning("Keep tags under 20 characters");
    else {
      setTags([...tags, tag]);
      setWarning("");
    }
    setText("");
  };

  const onKeyDown = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTag();
    } else if (e.key === "Backspace" && !text && tags.length) {
      setTags(tags.slice(0, -1));
    }
  };

  return (
    <div>
      <label htmlFor="tags" className="mb-1 block text-sm font-semibold">Tags <span className="font-normal text-muted">(optional, press Enter to add)</span></label>
      <div className="flex flex-wrap items-center gap-2 rounded-md border border-white/15 bg-[#2a2a2a] px-2 py-2 focus-within:border-brand">
        {tags.map((t) => (
          <span key={t} className="flex items-center gap-1 rounded-full bg-brand/20 px-2 py-0.5 text-sm text-brand">
            #{t}
            <button type="button" onClick={() => setTags(tags.filter((x) => x !== t))} aria-label={`Remove tag ${t}`}>
              <CloseIcon size={12} />
            </button>
          </span>
        ))}
        <input
          id="tags"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={onKeyDown}
          onBlur={addTag}
          placeholder={tags.length ? "" : "study, gym, night"}
          className="min-w-24 flex-1 bg-transparent px-1 text-sm outline-hidden"
        />
      </div>
      {warning && <p className="mt-1 text-sm text-yellow-300">{warning}</p>}
    </div>
  );
}
