import { translate } from '../i18n';
import type { Language } from '../types';

export default function StorageError({ lang, retry }: { lang: Language; retry?: () => void }) {
  return (
    <div role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-800">
      {translate('storageerror', lang)}
      {retry && <button type="button" onClick={retry} className="ml-2 font-semibold underline">{translate('tryagain', lang)}</button>}
    </div>
  );
}
