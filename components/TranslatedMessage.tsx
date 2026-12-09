"use client";

import { useTranslations } from "next-intl";

export function TranslatedMessage({
  namespace,
  messageKey,
  className = "",
}: {
  namespace: string;
  messageKey: string;
  className?: string;
}) {
  const t = useTranslations(namespace);
  return className ? <span className={className}>{t(messageKey)}</span> : <>{t(messageKey)}</>;
}
