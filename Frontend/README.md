This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.


## Estructura de la Base de Datos en MongoDB

Este documento explica la estructura y organización de los datos almacenados en la base de datos MongoDB. La información corresponde a instituciones educativas y su respectiva localización geográfica.  

---

# 📌 Documento en la Colección

Cada documento dentro de la colección representa **una institución educativa** y contiene la siguiente estructura:

```json
{
  "_id": "68dd43e770f9cf32ca16c995",
  "ID_INM": 664,
  "CLAVE_CT": "01DPR0698R2",
  "NOM_ENT": "Aguascalientes",
  "NOM_MUN": "Aguascalientes",
  "NOM_LOC": "Aguascalientes",
  "NOMBRECT": "2010 CENTENARIO DE LA REVOLUCION MEXICANA",
  "location": {
    "lat": 21.931875,
    "lon": -102.255371
  }
}
