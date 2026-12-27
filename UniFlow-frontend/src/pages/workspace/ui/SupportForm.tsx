import { openDialog } from './openDialog';
import { useRef, useState } from 'react';
import {
  portalAppeal,
  portalContactSupport,
  portalReply,
  type SupportDirectory,
  type Thread,
} from '../../../shared/api/academic.generated';
import type { Api } from '../model/learning';

export type AppealContext = { assignmentId: number; gradeId: number; title: string; result: string };
type Category = SupportDirectory['categories'][number];
type Props = {
  api: Api;
  groupId: number;
  categories: Category[];
  thread?: Thread;
  appeal?: AppealContext;
  initialTitle?: string;
  teacher?: boolean;
  preview?: boolean;
  setPreview?: (shown: boolean) => void;
  authorName?: string;
  onSent: (id: number) => void;
};

function CategoryPicker({
  categories,
  value,
  choose,
}: {
  categories: Category[];
  value?: Category;
  choose: (category: Category) => void;
}) {
  const menu = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  function show() {
    const rect = trigger.current!.getBoundingClientRect();
    const dialog = menu.current!;
    dialog.style.left = rect.left + 'px';
    dialog.style.width = Math.min(350, rect.width) + 'px';
    dialog.style.top = Math.max(8, Math.min(rect.bottom + 4, window.innerHeight - 300)) + 'px';
    openDialog(dialog);
  }
  return (
    <div className="sp-field">
      Категория
      <button type="button" ref={trigger} className="sp-picker" aria-haspopup="dialog" onClick={show}>
        {value || 'Выберите категорию'}
        <img src="/design-system/support/HeroiconsMiniChevronDown.svg" alt="" />
      </button>
      <dialog
        aria-label="Категория"
        ref={menu}
        onClick={(e) => {
          if (e.target === menu.current) menu.current.close();
        }}
      >
        {categories.map((option) => (
          <button
            type="button"
            aria-pressed={option === value}
            key={option}
            onClick={() => {
              choose(option);
              menu.current?.close();
            }}
          >
            {option}
          </button>
        ))}
      </dialog>
    </div>
  );
}

async function encode(file: File) {
  const content = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1]);
    reader.onerror = () => reject(new Error('Не удалось прочитать файл'));
    reader.readAsDataURL(file);
  });
  return { name: file.name, content };
}

export function SupportForm({
  api,
  groupId,
  categories,
  thread,
  teacher,
  preview,
  setPreview,
  authorName,
  appeal,
  initialTitle = '',
  onSent,
}: Props) {
  const [category, choose] = useState<Category>();
  const [title, setTitle] = useState(appeal ? ('Оценка за ' + appeal.title).slice(0, 180) : initialTitle);
  const [body, setBody] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [action, setAction] = useState('waiting');
  const fileInput = useRef<HTMLInputElement>(null);
  const error =
    files.length > 5
      ? 'Можно приложить до пяти файлов'
      : files.reduce((sum, file) => sum + file.size, 0) > 2097152
        ? 'Общий размер файлов превышает 2 МиБ'
        : files.some((f) => !f.size || f.name.length > 180 || !/[.](pdf|jpe?g|png)$/i.test(f.name))
          ? 'Выберите непустые PDF, JPEG или PNG с именем до 180 символов'
          : '';
  async function send() {
    let id = thread?.id;
    const ok = await api.run(
      async () => {
        const message = { body: body.trim(), files: await Promise.all(files.map(encode)) };
        if (thread) {
          const stage =
            teacher && (action === 'waiting' || action === 'progress' || action === 'resolved')
              ? action
              : undefined;
          const decision =
            teacher && (action === 'accepted' || action === 'rejected' || action === 'closed')
              ? action
              : undefined;
          await portalReply(
            { groupId, body: { ...message, threadId: thread.id, stage, decision } },
            api.token,
          );
        } else {
          const data = { ...message, title: title.trim() };
          const saved = appeal
            ? await portalAppeal(
                { groupId, body: { ...data, assignmentId: appeal.assignmentId, gradeId: appeal.gradeId } },
                api.token,
              )
            : await portalContactSupport({ groupId, body: { ...data, category } }, api.token);
          id = saved.id;
        }
      },
      thread ? 'Ответ отправлен' : 'Обращение отправлено',
    );
    if (ok && id) {
      setBody('');
      setFiles([]);
      onSent(id);
    }
  }
  if (preview && setPreview)
    return (
      <div className="sp-grid sp-preview">
        <section className="sp-card sp-stack">
          <h2>{title.trim()}</h2>
          <strong>{category}</strong>
          <p>{body.trim()}</p>
          {files.map((file, index) => (
            <small key={index}>{file.name}</small>
          ))}
        </section>
        <aside className="sp-card sp-stack">
          <h2>Служба поддержки</h2>
          <small>{authorName} · Преподаватель</small>
          <button className="sp-primary" disabled={api.busy} onClick={() => void send()}>
            {api.busy ? 'Отправляем…' : 'Отправить'}
          </button>
          <button className="sp-secondary" disabled={api.busy} onClick={() => setPreview(false)}>
            Редактировать
          </button>
        </aside>
      </div>
    );
  return (
    <form
      className={'sp-card ' + (thread ? 'sp-reply' : 'sp-form')}
      onSubmit={(e) => {
        e.preventDefault();
        if (setPreview) setPreview(true);
        else void send();
      }}
    >
      {thread ? (
        <h2>Ответить</h2>
      ) : (
        <>
          {appeal ? (
            <div className="sp-stack">
              <h2>Уточнение оценки</h2>
              <strong>{appeal.title}</strong>
              <p>{appeal.result}</p>
              <label>
                Категория
                <input disabled value="Оценки" />
              </label>
            </div>
          ) : (
            <>
              <h2>О чём ваше обращение?</h2>
              <CategoryPicker categories={categories} value={category} choose={choose} />
            </>
          )}
          <label>
            Тема
            <input
              required
              maxLength={180}
              placeholder="Кратко опишите вопрос"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </label>
        </>
      )}
      <label>
        {!thread && 'Описание'}
        <textarea
          aria-label={thread ? 'Ответ' : 'Описание'}
          required
          placeholder={thread ? 'Напишите сообщение' : 'Расскажите подробнее о ситуации'}
          maxLength={4000}
          value={body}
          onChange={(e) => setBody(e.target.value)}
        />
      </label>
      <input
        hidden
        ref={fileInput}
        type="file"
        multiple
        accept=".pdf,.jpg,.jpeg,.png"
        onChange={(e) => {
          setFiles([...files, ...Array.from(e.target.files ?? [])]);
          e.target.value = '';
        }}
      />
      <button
        className={thread ? 'sp-secondary' : 'sp-upload'}
        type="button"
        onClick={() => fileInput.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          setFiles([...files, ...Array.from(e.dataTransfer.files)]);
        }}
        title="PDF, PNG, JPEG · до 5 файлов · всего до 2 МиБ"
      >
        {thread ? (
          'Прикрепить файл'
        ) : (
          <>
            <img src="/design-system/support/OutlinePaperclip2.svg" alt="" />
            Прикрепить файлы<small className="sp-desktop">Выберите файлы или перетащите их сюда</small>
            <small className="sp-mobile">Выберите файл на устройстве</small>
          </>
        )}
      </button>
      {files.map((f, i) => (
        <button
          type="button"
          key={i}
          className="sp-secondary"
          onClick={() => setFiles(files.filter((_, index) => index !== i))}
        >
          {f.name} · Удалить
        </button>
      ))}
      {error && <p role="alert">{error}</p>}
      {!thread && <small>Не прикладывайте пароли и коды подтверждения.</small>}
      {teacher && thread && (
        <label>
          Состояние обращения
          <select value={action} onChange={(e) => setAction(e.target.value)}>
            <option value="waiting">Нужен ответ автора</option>
            <option value="progress">В работе</option>
            {thread.gradeId ? (
              <>
                <option value="accepted">Удовлетворить апелляцию</option>
                <option value="rejected">Отклонить апелляцию</option>
              </>
            ) : (
              <>
                <option value="resolved">Решено</option>
                <option value="closed">Закрыто</option>
              </>
            )}
          </select>
        </label>
      )}
      <button
        className="sp-primary"
        disabled={
          api.busy ||
          !!error ||
          !body.trim() ||
          (!thread && (!title.trim() || title.length > 180 || (!category && !appeal)))
        }
      >
        {api.busy
          ? 'Отправляем…'
          : thread
            ? 'Отправить сообщение'
            : setPreview
              ? 'Предпросмотр'
              : 'Отправить обращение'}
      </button>
    </form>
  );
}
