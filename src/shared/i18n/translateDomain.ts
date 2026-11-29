import type { ParseKeys } from 'i18next';
import i18n from './index';

export function translateDomain(key: string, options?: { defaultValue: string }): string {
  return options
    ? i18n.t(key as ParseKeys, { defaultValue: options.defaultValue })
    : i18n.t(key as ParseKeys);
}
