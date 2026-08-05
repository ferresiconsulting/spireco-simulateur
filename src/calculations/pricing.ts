/**
 * Détail HT/TVA/TTC de l'offre, pour affichage dans le rapport (page
 * "Votre situation"). Les prix saisis dans le formulaire (FinanceForm) sont
 * TTC — cette fonction ne fait que "désempiler" la TVA pour affichage, elle
 * ne change aucun montant déjà utilisé dans les calculs de rentabilité.
 *
 * ⚠️ Taux retenus à valider avec votre service comptable/fiscal avant
 * diffusion commerciale :
 *   - Kit PV : 10% si ≤ 3 kWc (taux réduit "rénovation énergétique" pour les
 *     logements de plus de 2 ans), 20% au-delà — règle générale actuelle,
 *     mais des exceptions existent (nature du bâtiment, ancienneté, etc.).
 *   - Batterie : 20% par défaut. Le taux réduit peut s'appliquer si la
 *     batterie est vendue comme un composant indissociable de l'installation
 *     PV ≤ 3 kWc — à confirmer, donc non présumé ici par prudence.
 */
export interface TvaLine {
  label: string
  ttc: number
  tvaRatePercent: number
  ht: number
  tva: number
}

export function tvaRateForKit(kitKwc: number): number {
  return kitKwc <= 3 ? 10 : 20
}

function breakdownTtc(label: string, ttc: number, tvaRatePercent: number): TvaLine {
  const ht = ttc / (1 + tvaRatePercent / 100)
  return { label, ttc, tvaRatePercent, ht, tva: ttc - ht }
}

export function computeOfferBreakdown(params: {
  kitKwc: number
  kitInstalledPrice: number
  batteryInstalledPrice: number
  subsidies: number
}): { lines: TvaLine[]; totalHt: number; totalTva: number; totalTtc: number; netAfterSubsidies: number } {
  const { kitKwc, kitInstalledPrice, batteryInstalledPrice, subsidies } = params

  const lines: TvaLine[] = []
  if (kitInstalledPrice > 0) {
    lines.push(breakdownTtc(`Kit photovoltaïque ${kitKwc} kWc`, kitInstalledPrice, tvaRateForKit(kitKwc)))
  }
  if (batteryInstalledPrice > 0) {
    lines.push(breakdownTtc('Batterie de stockage', batteryInstalledPrice, 20))
  }

  const totalHt = lines.reduce((sum, l) => sum + l.ht, 0)
  const totalTva = lines.reduce((sum, l) => sum + l.tva, 0)
  const totalTtc = lines.reduce((sum, l) => sum + l.ttc, 0)

  return { lines, totalHt, totalTva, totalTtc, netAfterSubsidies: totalTtc - subsidies }
}
