import { universityTime } from '../model/calendar';
import { academicTerm } from '../model/terms';
import { termName } from '../model/termName';

export function CourseTerm() {
  const year = academicTerm(universityTime(new Date()).day).slice(0, 4);
  return <label>Семестр
    <select name="term" defaultValue="">
      <option value="">Не указан</option>
      {Array.from({ length: 24 }, (_, i) => {
        const code = year + '-' + (i + 1);
        return <option key={code} value={code}>{termName(code)}</option>;
      })}
    </select>
  </label>;
}
