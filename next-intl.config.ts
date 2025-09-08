import { notFound } from 'next/navigation';
import { getRequestConfig } from 'next-intl/server';

export default getRequestConfig(async ({ locale }) => {
    if (!locale) {
        notFound();
    }

    const messages = await import(`./messages/${locale}.json`)
    .then((module) => module.default)
    .catch(() => notFound());

    return {
        messages,
        locale
    };
});