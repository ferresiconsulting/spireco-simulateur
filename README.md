# SPIRECO — Simulateur prospect

Application 100 % client-side pour saisir en RDV la consommation d'un prospect et générer sur place un rapport PDF de 5 pages (dimensionnement solaire + batterie, simulation financière 20 ans, clôture avec CTA).

## Démarrer en local

```bash
npm install
npm run dev
```

Ouvre l'URL affichée (par défaut http://localhost:5173).

## Build de production

```bash
npm run build
npm run preview   # pour vérifier le build localement
```

Le dossier `dist/` généré est prêt pour un déploiement statique (Vercel : `vercel deploy` ou import du repo).

## Photo + carte de l'adresse (optionnel)

Pour afficher une vue de la rue (Street View) et une vue satellite dès que l'adresse du client est saisie :

1. Crée une clé API sur [Google Cloud Console](https://console.cloud.google.com/) avec les API **Street View Static API** et **Maps Static API** activées, restreinte aux domaines autorisés.
2. En local : copie `.env.example` vers `.env` et renseigne `VITE_GOOGLE_MAPS_API_KEY`.
3. Sur Vercel : Project Settings → Environment Variables → ajoute `VITE_GOOGLE_MAPS_API_KEY` (puis redéploie).

Sans clé configurée, cette section reste simplement masquée — le reste de l'app fonctionne normalement.

## Notes

- Aucune donnée n'est envoyée à un serveur : tout reste en mémoire côté navigateur.
- Le kit PV et la batterie sont auto-suggérés tant que les sélecteurs correspondants n'ont pas été modifiés manuellement.
- Tant que la consommation, le prix du kWh, le prix du kit ou le prix de la batterie ne sont pas renseignés, les sections concernées du rapport affichent un état "à compléter".
