import { ClipboardIcon, CopyToClipboard } from '@gravity-ui/uikit';

import i18n from './i18n';


export function CopyableId({ value }: { value: string }) {
    return <CopyToClipboard text={value} timeout={1200}>
        {status => <button type="button" className="cluster-top-details__copy" title={i18n('copyValue')}
            aria-label={`${i18n('copyValue')} ${value}`}>
            {value} <ClipboardIcon size={12} status={status}/>
        </button>}
    </CopyToClipboard>;
}
