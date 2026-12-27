import { useState } from 'react';
import { removeCourseMaterial, updateCourseMaterial, updateCourseAssignment, type Material } from '../../../shared/api/academic.generated';
import type { Api, Assignment, Member } from '../model/learning';
import { Editor } from './Learning';

export function MaterialAudience({ students, recipients }: { students?: Member[]; recipients?: number[] | null }) {
  const [wholeGroup, setWholeGroup] = useState(!recipients);
  return (
    <fieldset>
      <legend>Получатели</legend>
      <label>
        Доступ к материалу
        <select name="access" value={wholeGroup ? 'group' : 'selected'} onChange={event => setWholeGroup(event.target.value === 'group')}>
          <option value="group">Вся группа</option>
          <option value="selected">Выбранные студенты</option>
        </select>
      </label>
      {!wholeGroup && (
        <label>
          Выберите получателей
          <select name="recipients" multiple required defaultValue={recipients?.map(String)}>
            {students?.map(student => (
              <option key={student.userId} value={student.userId}>{student.lastName} {student.firstName}</option>
            ))}
          </select>
        </label>
      )}
    </fieldset>
  );
}

export function audience(data: FormData) {
  if (data.get('access') === 'group') return null;
  const ids = data.getAll('recipients').map(Number);
  if (!ids.length) throw new Error('Выберите получателей');
  return ids;
}

export function MaterialActions({ api, material, students, back }: {
  api: Api; material: Material; students?: Member[]; back: () => void;
}) {
  const [mode, setMode] = useState<'edit' | 'remove'>();
  const input = { courseId: material.courseId, materialId: material.id };
  if (mode === 'remove') return <section>
    <h2>Удалить материал «{material.title}»?</h2>
    <p>Публикация исчезнет из курса. Ссылки на неё в подготовке к экзамену станут недоступны.</p>
    <button className="tc-primary" disabled={api.busy} onClick={async () => {
      if (await api.run(() => removeCourseMaterial(input, api.token), 'Материал удалён')) back();
    }}>Подтвердить удаление</button>
    <button className="tc-secondary" disabled={api.busy} onClick={() => setMode(undefined)}>Отмена</button>
  </section>;
  if (mode === 'edit') return <>
    <Editor api={api} title="Сохранить изменения" submit={data => api.run(async () => {
      await updateCourseMaterial({ ...input, body: {
        title: String(data.get('title')).trim(),
        description: String(data.get('description')).trim() || null,
        recipientIds: audience(data),
      } }, api.token);
      setMode(undefined);
    }, 'Материал обновлён')}>
      <label>Название<input name="title" defaultValue={material.title} required maxLength={255} pattern=".*\S.*" /></label>
      <label>Описание<textarea name="description" defaultValue={material.description ?? ''} maxLength={20000} /></label>
      <MaterialAudience students={students} recipients={material.recipientIds} />
    </Editor>
    <button className="tc-secondary" onClick={() => setMode(undefined)}>Отмена</button>
  </>;
  return <>
    <button className="tc-secondary" onClick={() => setMode('edit')}>Редактировать материал</button>
    <button className="tc-secondary" onClick={() => setMode('remove')}>Удалить материал</button>
  </>;
}

export function EditAssignment({ api, task }: { api: Api; task: Assignment }) {
  const [editing, setEditing] = useState(false);
  if (task.state === 'closed') return null;
  if (!editing) return <button className="tc-secondary" onClick={() => setEditing(true)}>Изменить задание</button>;
  const localDue = new Date(Date.parse(task.dueAt) + 3 * 3600000).toISOString().slice(0, 19);
  return <section className="teacher-card">
    <h2>Изменить задание</h2>
    <Editor api={api} title="Сохранить изменения" submit={data => api.run(async () => {
      const instructions = String(data.get('instructions')).trim();
      if (!instructions) throw new Error('Укажите условие задания');
      await updateCourseAssignment({ courseId: task.courseId, assignmentId: task.id, body: {
        title: String(data.get('title')).trim(),
        instructions,
        dueAt: new Date(String(data.get('due')) + '+03:00').toISOString(),
        allowResubmission: data.has('repeat'),
      } }, api.token);
      setEditing(false);
    }, 'Задание изменено')}>
      <label>Название<input name="title" required defaultValue={task.title} maxLength={255} pattern=".*\S.*" /></label>
      <label>Условие<textarea name="instructions" defaultValue={task.instructions} required maxLength={20000} /></label>
      <label>Срок сдачи по Кирову<input type="datetime-local" step="1" defaultValue={localDue} name="due" required /></label>
      <label><input name="repeat" type="checkbox" defaultChecked={task.allowResubmission} /> Разрешить повторную сдачу</label>
    </Editor>
    <button className="tc-secondary" onClick={() => setEditing(false)}>Отмена</button>
  </section>;
}
