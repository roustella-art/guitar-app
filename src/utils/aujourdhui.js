const JOURS = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi']

export const DUREE_COURS = 60

function minutes(heure) {
  const m = /(\d{1,2})\D*(\d{2})?/.exec((heure || '').trim())
  return m ? Number(m[1]) * 60 + Number(m[2] || 0) : null
}

// L'élève dont le cours est en cours ou vient ensuite aujourd'hui ; une fois
// la journée finie, le dernier. Aucune cible un jour sans cours.
export function eleveDuMoment(eleves, maintenant = new Date()) {
  const jour = JOURS[maintenant.getDay()]
  const t = maintenant.getHours() * 60 + maintenant.getMinutes()

  const duJour = eleves
    .filter(e => !e.archive && !e.volant && e.jour === jour && minutes(e.heure) !== null)
    .sort((a, b) => minutes(a.heure) - minutes(b.heure))

  const cible = duJour.find(e => minutes(e.heure) + DUREE_COURS > t) ?? duJour[duJour.length - 1] ?? null
  return { jour, cible }
}
