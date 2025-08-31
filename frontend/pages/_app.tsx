import React from "react";
import type { AppProps } from "next/app";
import Head from "next/head";
import { ThemeProvider } from "../src/components/theme-provider";
import { Toaster as ToastToaster } from "../src/components/ui/toaster";
import "../src/output.css";
import "../src/styles/dark-mode-fixes.css";
import "../src/styles/modern-dashboard.css";

export default function App({ Component, pageProps }: AppProps) {
  return (
    <>
      <Head>
        <title>Closer - Sistema de Gerenciamento</title>
        <meta
          name="description"
          content="Sistema de gerenciamento do Estudio Closer"
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
        <Component {...pageProps} />
        <ToastToaster />
      </ThemeProvider>
    </>
  );
}
