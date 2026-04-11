"use client";

import { ApolloProvider } from "@apollo/client/react";
import { ThemeProvider } from "next-themes";
import { Toaster } from "react-hot-toast";
import client from "@/lib/apollo-client";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ApolloProvider client={client}>
      <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: "oklch(0.18 0.005 240)",
              color: "oklch(0.86 0.004 240)",
              border: "1px solid oklch(0.22 0.005 240)",
              borderRadius: "0.375rem",
              fontSize: "0.875rem",
              fontFamily: "var(--font-barlow), system-ui, sans-serif",
            },
            success: {
              iconTheme: {
                primary: "oklch(0.66 0.175 192)",
                secondary: "oklch(0.10 0.006 240)",
              },
            },
            error: {
              iconTheme: {
                primary: "oklch(0.58 0.22 27)",
                secondary: "oklch(0.10 0.006 240)",
              },
            },
          }}
        />
      </ThemeProvider>
    </ApolloProvider>
  );
}
