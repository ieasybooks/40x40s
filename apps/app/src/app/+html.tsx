import { description } from "../features/infoContent";
import { ScrollViewStyleReset, useServerDocumentContext } from "expo-router/html";
import type { ReactNode } from "react";
import { brand, day, night } from "@forties/design";

export default function Document({ children }: { children: ReactNode }) {
  const { htmlAttributes, bodyAttributes, headNodes, bodyNodes } = useServerDocumentContext();
  return (
    <html {...htmlAttributes} dir="rtl" lang="ar">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="theme-color" media="(prefers-color-scheme: light)" content={day.paper} />
        <meta name="theme-color" media="(prefers-color-scheme: dark)" content={night.paper} />
        <meta name="description" content={description} />
        <title>{brand}</title>
        <ScrollViewStyleReset />
        <style
          dangerouslySetInnerHTML={{
            __html: `html,body{background:${day.paper};height:100%;overflow:hidden}@media(prefers-color-scheme:dark){html,body{background:${night.paper}}}#root{height:100dvh;display:flex;flex:1}*{scrollbar-width:thin;scrollbar-color:#797b742e transparent} [role=button]:focus-visible{outline:2px solid #9b844b;outline-offset:-2px} @media(hover:hover){[role=button]:hover{filter:brightness(.92)}}`,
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
