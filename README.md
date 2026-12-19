# F. Amaral & Co.

Creative technology studio website built with plain React, CSS and Vite.

The root contains the production build for https://f-amaral-co.github.io/.
GitHub Pages uses the main branch and the repository root.

## Local development

Use Node.js 22.12+ and run the following from the repository root.

```sh
cd source
npm ci
npm run dev
```

Edit main.jsx for content and contact details. The email link opens the visitor’s email client.

## Publish changes

From the source directory run the following commands.

```sh
npm run build
cp -R docs/. ../
```

Commit the source and updated root files together. Remove obsolete hashed bundles from the root assets directory when replacing them.
