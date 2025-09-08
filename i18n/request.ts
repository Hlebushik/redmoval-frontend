import { getRequestConfig } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { locales, type Locales} from '../config';

export default getRequestConfig(async ({ requestLocale }) => {
    const locale = ((await requestLocale ?? "en") as Locales);

    if (!locales.includes(locale)) {
        notFound();
    }

    const messages = (await import(`../messages/${locale}.json`)).default;

    return {
        locale,
        messages,
    };
});