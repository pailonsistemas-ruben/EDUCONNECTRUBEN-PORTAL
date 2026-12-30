# Academia Educativa «EduConnectRubén» — Portal Central (16 Carreras)

Portal central estático (**PWA**, **Netlify-ready**, **nunca se duerme**) que unifica las **4 Áreas y 16 Carreras Técnicas Gratuitas** de la Academia Educativa «EduConnectRubén» (Prof. Rubén Condori Lazo · Bolivia).

## Arquitectura recomendada: **100% Netlify + Neon (Sin sueño)**
- **Portal Central (`educonnect-portal`):** sitio estático en Netlify (`< 1 s`, HTTPS gratis, **no se duerme nunca**).
- **16 Apps de Carrera (1 Molde → 16 cuentas):** cada carrera puede desplegarse en su propia cuenta gratis de **Netlify (Frontend + Netlify Functions Node.js)** + **Neon Postgres (`DATABASE_URL`)** — **sin** el sueño de 30–50 segundos de Render Free.
- **Archivos pesados en Google Drive / YouTube:** PDFs, DOCXs, audios y videos permanecen en Drive; Neon solo almacena usuarios (contraseñas hasheadas con `bcrypt`), roles, notas, entregas y enlaces.

## Cómo conectar una nueva app de carrera (0 cambios en HTML)
1. Abre `data/catalogo.json`.
2. Busca la carrera (ej. `"codigo": "SIS"` o `"codigo": "MUS"`).
3. Pega la URL publicada en Netlify en `"appUrl"`:
   ```json
   "appUrl": "https://sis-educonnect.netlify.app"
   ```
4. Automáticamente el modal de esa carrera activa los 3 botones oficiales:
   - **Acceso Libre:** `https://<app>/public.html`
   - **Solo Estudiantes:** `https://<app>/login.html`
   - **Explicación Multimedia:** `https://<app>/tercer_grupo.html`

## Despliegue en Netlify
- Arrastra esta carpeta (o conecta el repo de GitHub) en Netlify.
- **Build command:** *(vacío)*
- **Publish directory:** `.`
- Incluye `_headers` para caché instantáneo en `index.html`, `sw.js`, `manifest.json` y `data/catalogo.json`.
