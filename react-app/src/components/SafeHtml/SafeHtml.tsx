import DOMPurify from 'dompurify';
import { createElement, useMemo } from 'react';

interface SafeHtmlProps {
  html: string | undefined;
  as?: 'div' | 'p' | 'span';
  className?: string;
}

export default function SafeHtml({ html, as = 'div', className }: SafeHtmlProps) {
  const sanitized = useMemo(() => DOMPurify.sanitize(html ?? ''), [html]);
  return createElement(as, { className, dangerouslySetInnerHTML: { __html: sanitized } });
}
