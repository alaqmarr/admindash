import type { Config } from "tailwindcss";
import typography from "@tailwindcss/typography";
import  fontFamily from "tailwindcss/defaultTheme";

const config: Config = {

  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
  ],

  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
      typography: ({ theme }) => ({
        DEFAULT: {
          css: {
            color: theme("colors.foreground"),
            a: {
              color: theme("colors.primary.DEFAULT"),
              textDecoration: "none",
              fontWeight: "500",
              "&:hover": {
                textDecoration: "underline",
              },
            },
            h1: {
              fontWeight: "700",
              fontSize: "2rem",
              marginTop: "2.5rem",
              marginBottom: "1rem",
            },
            h2: {
              fontWeight: "600",
              fontSize: "1.5rem",
              marginTop: "2rem",
              marginBottom: "0.75rem",
            },
            h3: {
              fontWeight: "600",
              fontSize: "1.25rem",
              marginTop: "1.5rem",
              marginBottom: "0.5rem",
            },
            code: {
              backgroundColor: theme("colors.muted.DEFAULT"),
              padding: "0.2em 0.4em",
              borderRadius: "0.25rem",
              fontSize: "0.875em",
            },
            pre: {
              backgroundColor: theme("colors.muted.DEFAULT"),
              padding: "1rem",
              borderRadius: "0.75rem",
            },
            blockquote: {
              borderLeftColor: theme("colors.primary.DEFAULT"),
              color: theme("colors.muted.foreground"),
              fontStyle: "italic",
            },
          },
        },
        invert: {
          css: {
            a: {
              color: theme("colors.primary.foreground"),
            },
            blockquote: {
              borderLeftColor: theme("colors.primary.foreground"),
            },
          },
        },
      }),
    },
  },
  plugins: [typography, require("tailwindcss-animate"), require("@tailwindcss/typography")],
};

export default config;
