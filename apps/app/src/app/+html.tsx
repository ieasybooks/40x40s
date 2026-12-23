import { ScrollViewStyleReset, useServerDocumentContext } from "expo-router/html";
import type { ReactNode } from "react";
import { day, night } from "@forties/design";
import { beforePaint } from "../lib/display";
import { readerStyles } from "../ui/readerStyles";
import { AppBanner, bannerStyles, storeStyles } from "../features/stores/Banner";
import { appleId, isAppPage, smartBanner, storeRedirect } from "../features/stores/links";

export default function Document({ children, pathname }: { children: ReactNode; pathname: string }) {
  const { htmlAttributes, bodyAttributes, headNodes, bodyNodes } = useServerDocumentContext();
  const en = pathname.startsWith("/en/");
  const app = isAppPage(pathname);
  const banner = !app && !pathname.includes("+not-found");
  return (
    <html {...htmlAttributes} dir={en ? "ltr" : "rtl"} lang={en ? "en" : "ar"}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        {app && <script dangerouslySetInnerHTML={{ __html: storeRedirect() }} />}
        {banner && appleId && (
          <>
            <meta name="apple-itunes-app" content={`app-id=${appleId}`} />
            <script dangerouslySetInnerHTML={{ __html: smartBanner(appleId) }} />
          </>
        )}
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-title" content={en ? "40x40s" : "موسوعة الأربعين"} />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <meta name="theme-color" media="(prefers-color-scheme: light)" content={day.paper} />
        <meta name="theme-color" media="(prefers-color-scheme: dark)" content={night.paper} />
        <ScrollViewStyleReset />
        <script dangerouslySetInnerHTML={{ __html: beforePaint }} />
        <style dangerouslySetInnerHTML={{ __html: readerStyles + bannerStyles + (app ? storeStyles : "") }} />
        {headNodes}
      </head>
      <body {...bodyAttributes}>
        {banner && <AppBanner />}
        {children}
        {bodyNodes}
      </body>
    </html>
  );
}
