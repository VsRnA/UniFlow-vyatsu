import type { ButtonHTMLAttributes } from 'react';

type PaginationProps = {
  currentPage: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  getPageLabel?: (page: number) => string;
  className?: string;
};

export function Pagination({ currentPage, pageCount, onPageChange, getPageLabel = (page) => `Страница ${page}`, className = '' }: PaginationProps) {
  if (pageCount < 1) return null;

  const pages = Array.from({ length: pageCount }, (_, index) => index + 1);
  const buttonProps: ButtonHTMLAttributes<HTMLButtonElement> = { type: 'button' };

  return (
    <nav className={['uf-pagination', className].filter(Boolean).join(' ')} aria-label="Страницы">
      <button {...buttonProps} className="uf-pagination__button" aria-label="Предыдущая страница" disabled={currentPage <= 1} onClick={() => onPageChange(currentPage - 1)}>‹</button>
      {pages.map((page) => (
        <button
          {...buttonProps}
          key={page}
          className="uf-pagination__button"
          aria-label={getPageLabel(page)}
          aria-current={page === currentPage ? 'page' : undefined}
          onClick={() => onPageChange(page)}
        >{page}</button>
      ))}
      <button {...buttonProps} className="uf-pagination__button" aria-label="Следующая страница" disabled={currentPage >= pageCount} onClick={() => onPageChange(currentPage + 1)}>›</button>
    </nav>
  );
}
