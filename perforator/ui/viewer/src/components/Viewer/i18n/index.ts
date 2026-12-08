import { i18n } from '../../../utils/i18n.js';

import en from './en.json' with { type: 'json' };


const keyset = 'components/Viewer';

i18n.registerKeyset('en', keyset, en);

export default i18n.keyset<keyof typeof en>(keyset);
