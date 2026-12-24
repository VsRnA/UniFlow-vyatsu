import { ChevronDown, ChevronRight, CircleHelp, Megaphone, RefreshCw, Settings2, ShieldCheck, Users } from 'lucide-react';
import type { CurrentUser, GroupMembership } from '../../../entities/user';
import { PageHeader } from '../../../shared/ui';

type ProfilePageProps = {
  status: 'loading' | 'ready' | 'error';
  error: string;
  user: CurrentUser | null;
  group: string;
  groups: GroupMembership[];
  groupBusy: boolean;
  role: string;
  demoState: 'normal' | 'loading' | 'offline' | 'no-schedule';
  onDemoStateChange: (value: string) => void;
  onSelectGroup: (groupId: number | null) => void;
  onOpenGroup: () => void;
  onOpenAnnouncements: () => void;
  onHelp: () => void;
};

export default function ProfilePage({
  status,
  error,
  user,
  group,
  groups,
  groupBusy,
  role,
  demoState,
  onDemoStateChange,
  onSelectGroup,
  onOpenGroup,
  onOpenAnnouncements,
  onHelp,
}: ProfilePageProps) {
  return <>
    <PageHeader title="Профиль" subtitle="Аккаунт ВятГУ" />
    {status === 'loading' ? <section className="loading-stack" aria-label="Загрузка профиля"><div/><div/></section> : status === 'error' ? <section className="state-panel"><div className="state-icon error-icon"><RefreshCw size={20}/></div><h2>Не удалось загрузить профиль</h2><p>{error}</p></section> : user && <>
      <section className="surface profile-card"><span className="avatar profile-avatar">{`${user.firstName[0] || ''}${user.lastName[0] || ''}`}</span><div><h2>{user.firstName} {user.lastName}{user.middleName ? ` ${user.middleName}` : ''}</h2><p>{user.email}</p></div><ShieldCheck size={20}/></section>
      <section className="surface profile-section"><div className="section-title"><h2>Учебная группа</h2><span className="access-chip">{group ? 'Выбрана' : 'Не выбрана'}</span></div><label className="select-wrap"><select value={user.selectedGroupId || ''} disabled={groupBusy} onChange={(event) => { const value = event.target.value; onSelectGroup(value ? Number(value) : null); }} aria-label="Выбрать учебную группу"><option value="">Не выбрана</option>{groups.map((membership) => <option key={membership.id} value={membership.id}>{membership.code} · {membership.name}</option>)}</select><ChevronDown size={17}/></label>{!groups.length && <p className="profile-help">Для аккаунта пока не импортированы подтвержденные членства.</p>}<button className="profile-link" onClick={onOpenGroup}><Users size={17}/><span>Состав группы и управление</span><ChevronRight size={17}/></button></section>
      <section className="surface profile-section"><div className="section-title"><h2>Роль в выбранной группе</h2><span className="access-chip">Из Backend</span></div><p className="profile-help">{role}</p></section>
    </>}
    <section className="surface profile-section"><div className="section-title"><h2>Предпросмотр состояний</h2><Settings2 size={17}/></div><p className="profile-help">Состояния интерфейса для проверки прототипа.</p><label className="select-wrap"><select value={demoState} onChange={(event) => onDemoStateChange(event.target.value)} aria-label="Состояние интерфейса"><option value="normal">Обычное</option><option value="loading">Загрузка</option><option value="offline">Ошибка сети</option><option value="no-schedule">Нет расписания</option></select><ChevronDown size={17}/></label></section>
    <button className="profile-link full-link" onClick={onOpenAnnouncements}><Megaphone size={17}/><span>Объявления</span><ChevronRight size={17}/></button>
    <button className="profile-link full-link" onClick={onHelp}><CircleHelp size={17}/><span>Помощь</span><ChevronRight size={17}/></button>
  </>;
}
