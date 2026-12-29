import {defineConfig} from 'vite'
import react from '@vitejs/plugin-react'
// relative base: works under any GitHub repository name
export default defineConfig({base:'./',plugins:[react()]})
