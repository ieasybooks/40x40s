import { ScrollViewStyleReset, useServerDocumentContext } from "expo-router/html";
import type { ReactNode } from "react";
import { day, night } from "@forties/design";
import { readerStyles } from "../ui/readerStyles";

export default function Document({ children, pathname }: { children: ReactNode; pathname: string }) {
  const { htmlAttributes, bodyAttributes, headNodes, bodyNodes } = useServerDocumentContext();
  const en = pathname.startsWith("/en/");
  return (
    <html {...htmlAttributes} dir={en ? "ltr" : "rtl"} lang={en ? "en" : "ar"}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="theme-color" media="(prefers-color-scheme: light)" content={day.paper} />
        <meta name="theme-color" media="(prefers-color-scheme: dark)" content={night.paper} />
        <ScrollViewStyleReset />
        <style dangerouslySetInnerHTML={{ __html: readerStyles }} />
        <style
          dangerouslySetInnerHTML={{
            __html: `html,body{background:${day.paper};height:100%;overflow:hidden}@media(prefers-color-scheme:dark){html,body{background:${night.paper}}}#root{height:100dvh;display:flex;flex:1}*{scrollbar-width:thin;scrollbar-color:#797b742e transparent}`,
          }}
        />
        {headNodes}
      </head>
      <body {...bodyAttributes}>
        {children}
        {bodyNodes}
      </body>
    </html>
  );
}
