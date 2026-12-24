import { ArrowLeft } from 'lucide-react';

type PageId = string;

type PageHeaderProps = {
  title: string;
  subtitle?: string;
  back?: PageId;
  onBack?: (page: PageId) => void;
};

export function PageHeader({ title, subtitle, back, onBack }: PageHeaderProps) {
  return <div className="page-heading">
    {back && <button className="back-button" onClick={() => onBack?.(back)} aria-label="Назад"><ArrowLeft size={19}/></button>}
    <div><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div>
  </div>;
}
