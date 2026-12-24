import type { AnchorHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';

interface Props extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  /** lamp: the main action. ink: the main action on day. line: the second one. */
  tone?: 'lamp' | 'ink' | 'line';
  size?: 'md' | 'sm';
  to?: string;
  href?: string;
  external?: boolean;
  children: ReactNode;
}

export default function Button({ tone = 'lamp', size = 'md', to, href, external, className, children, ...rest }: Props) {
  const cls = cn('btn', tone === 'ink' && 'btn-ink', tone === 'line' && 'btn-line', size === 'sm' && 'btn-sm', className);
  if (to)
    return (
      <Link to={to} viewTransition className={cls} {...rest}>
        {children}
      </Link>
    );
  return (
    <a href={href} className={cls} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} {...rest}>
      {children}
    </a>
  );
}
