/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/app/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
    "./src/lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        primary: "var(--primary)",
        "primary-mid": "var(--primary-mid)",
        "primary-light": "var(--primary-light)",
        accent: "var(--accent)",
        "accent-pale": "var(--accent-pale)",
        bg: "var(--bg)",
        "bg-alt": "var(--bg-alt)",
        ink: "var(--ink)",
        "ink-soft": "var(--ink-soft)",
        "ink-muted": "var(--ink-muted)",
        border: "var(--border)",
        "border-strong": "var(--border-strong)",
        success: "var(--success)",
        warning: "var(--warning)",
        danger: "var(--danger)"
      },
      boxShadow: {
        glow: "0 12px 40px rgba(26, 77, 46, 0.18)"
      }
    }
  },
  plugins: []
};
