import { setupNotifier } from './toast.native';
import { setupYupLocale } from './yup';

setupNotifier();
setupYupLocale();

export { Toast } from './toast.native';
