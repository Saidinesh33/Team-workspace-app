import { useRef } from 'react';
import { Paperclip } from 'lucide-react';

export default function FileUploader({ onFile }) {
  const inputRef = useRef(null);

  return (
    <>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="text-gray-400 hover:text-white p-1"
        title="Attach file"
      >
        <Paperclip size={18} />
      </button>
      <input
        ref={inputRef}
        type="file"
        className="hidden"
        accept="image/*,.pdf,.txt,.doc,.docx"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onFile(f);
          e.target.value = '';
        }}
      />
    </>
  );
}
