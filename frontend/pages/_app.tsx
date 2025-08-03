import React from "react"
import type { AppProps } from "next/app"
import Head from "next/head"
import { ThemeProvider as MuiThemeProvider } from "@mui/material/styles"
import { ThemeProvider } from "../src/components/theme-provider"
import CssBaseline from "@mui/material/CssBaseline"
import muiTheme from "../src/theme"
import "../src/output.css"
import "../src/styles/dark-mode-fixes.css"
import "../src/styles/modern-dashboard.css"

export default function App({ Component, pageProps }: AppProps) {
  return (
    <>
      <Head>
        <title>Closer - Sistema de Gerenciamento</title>
        <meta name="description" content="Sistema de gerenciamento do Estudio Closer" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
    <MuiThemeProvider theme={muiTheme}>
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
        <CssBaseline />
        <Component {...pageProps} />
      </ThemeProvider>
    </MuiThemeProvider>
    </>
  )
} 