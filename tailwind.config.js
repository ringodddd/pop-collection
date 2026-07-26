/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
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
        destructive: {
          DEFAULT: "hsl(var(--destructive) / <alpha-value>)",
          foreground: "hsl(var(--destructive-foreground) / <alpha-value>)",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        sidebar: {
          DEFAULT: "hsl(var(--sidebar-background))",
          foreground: "hsl(var(--sidebar-foreground))",
          primary: "hsl(var(--sidebar-primary))",
          "primary-foreground": "hsl(var(--sidebar-primary-foreground))",
          accent: "hsl(var(--sidebar-accent))",
          "accent-foreground": "hsl(var(--sidebar-accent-foreground))",
          border: "hsl(var(--sidebar-border))",
          ring: "hsl(var(--sidebar-ring))",
        },
        /* ── Kimi 设计令牌色（指向 index.css 的 CSS 变量；calc(<alpha-value> * 100%) 使 /10、/25 等透明度修饰符可用） ── */
        label: {
          primary: "color-mix(in oklab, var(--label-primary) calc(<alpha-value> * 100%), transparent)",
          secondary: "color-mix(in oklab, var(--label-secondary) calc(<alpha-value> * 100%), transparent)",
          tertiary: "color-mix(in oklab, var(--label-tertiary) calc(<alpha-value> * 100%), transparent)",
          quaternary: "color-mix(in oklab, var(--label-quaternary) calc(<alpha-value> * 100%), transparent)",
        },
        fill: {
          f1: "color-mix(in oklab, var(--fill-f1) calc(<alpha-value> * 100%), transparent)",
          f2: "color-mix(in oklab, var(--fill-f2) calc(<alpha-value> * 100%), transparent)",
          f3: "color-mix(in oklab, var(--fill-f3) calc(<alpha-value> * 100%), transparent)",
        },
        separator: "color-mix(in oklab, var(--separator-s1) calc(<alpha-value> * 100%), transparent)",
        status: {
          green: "color-mix(in oklab, var(--status-green) calc(<alpha-value> * 100%), transparent)",
          danger: "color-mix(in oklab, var(--status-danger) calc(<alpha-value> * 100%), transparent)",
          blue: "color-mix(in oklab, var(--status-blue) calc(<alpha-value> * 100%), transparent)",
        },
        mask: "color-mix(in oklab, var(--mask-base) calc(<alpha-value> * 100%), transparent)",
      },
      borderRadius: {
        xl: "calc(var(--radius) + 4px)",
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        xs: "calc(var(--radius) - 6px)",
      },
      boxShadow: {
        xs: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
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
        "caret-blink": {
          "0%,70%,100%": { opacity: "1" },
          "20%,50%": { opacity: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "caret-blink": "caret-blink 1.25s ease-out infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
}