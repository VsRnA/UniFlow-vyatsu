import { useEffect, useState } from 'react';

export type Attachment = Pick<File, 'name' | 'size'>;

function formatSize(bytes: number) {
  if (bytes < 1000) return `${bytes} Б`;
  const value = bytes < 1e6 ? bytes / 1000 : bytes / 1e6;
  return `${value.toLocaleString('ru-RU', { maximumFractionDigits: 1 })} ${bytes < 1e6 ? 'КБ' : 'МБ'}`;
}

function Preview({ file }: { file: Attachment }) {
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    if (!(file instanceof File) || !/^image\/(png|jpeg|webp)$/.test(file.type) || file.size > 5e6) return;
    const source = URL.createObjectURL(file);
    setUrl(source);
    return () => URL.revokeObjectURL(source);
  }, [file]);

  if (url) return <img className="ai-file-preview" src={url} alt="" onError={() => setUrl(undefined)} />;
  const extension = file.name.match(/\.([a-z0-9]{1,4})$/i)?.[1];
  return <span className="ai-file-preview">{extension?.toUpperCase() || 'Файл'}</span>;
}

export function AssistantAttachments({ files, onRemove }: {
  files: Attachment[];
  onRemove?: (index: number) => void;
}) {
  return (
    <ul className="ai-files" aria-label="Вложения">
      {files.map((file, index) => (
        <li key={JSON.stringify([file.name, file.size, index])}>
          <Preview file={file} />
          <div>
            <span title={file.name}>{file.name}</span>
            <small>{formatSize(file.size)}</small>
          </div>
          {onRemove && (
            <button type="button" aria-label={`Убрать ${file.name}`} onClick={() => onRemove(index)}>
              <img alt="" src="/design-system/assistant/close.svg" />
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}
