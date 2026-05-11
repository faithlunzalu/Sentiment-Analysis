import { readdirSync, statSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = dirname(fileURLToPath(import.meta.url))

function collectContentPaths() {
  const out = [join(rootDir, 'index.html')]
  const allowed = new Set(['.js', '.ts', '.jsx', '.tsx'])

  function walk(dir) {
    for (const name of readdirSync(dir)) {
      const full = join(dir, name)
      const st = statSync(full)
      if (st.isDirectory()) walk(full)
      else {
        const idx = name.lastIndexOf('.')
        const ext = idx >= 0 ? name.slice(idx) : ''
        if (allowed.has(ext)) out.push(full)
      }
    }
  }

  walk(join(rootDir, 'src'))
  return out
}

export default {
  content: collectContentPaths(),
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      colors: {
        sentiment: {
          positive: '#22c55e',
          neutral: '#eab308',
          negative: '#ef4444',
        }
      }
    },
  },
  plugins: [],
}
