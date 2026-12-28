import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// Fichier HTML unique (tout le JS et le CSS intégrés) seulement pour l'aperçu publié :
// `npm run build:preview` (mode « memory »), ou l'ancienne commande avec VITE_MEMORY=1.
// La version de production garde des fichiers séparés, mis en cache par le navigateur.
export default defineConfig(({ mode }) => ({
  plugins: [react(), ...(mode === 'memory' || process.env.VITE_MEMORY ? [viteSingleFile()] : [])],
}))
