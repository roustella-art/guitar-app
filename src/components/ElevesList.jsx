import { useState, useEffect } from 'react'

import { plusRecenteDabord } from '../utils/dates'
import { eleveDuMoment, etatDuJour } from '../utils/aujourdhui'

const JOURS_ORDER = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"]

export default function ElevesList({ eleves, onSelectEleve, onAddNew, onExport, onPasteImport, onShowCours, onShowJournal, onShowPlanning, coursCount }) {
  const [voirArchives, setVoirArchives] = useState(false)

  const totalSeances = eleves.reduce((n, e) => n + (e.seances?.length || 0), 0)
  const actifs = eleves.filter(e => !e.archive)
  const archives = eleves.filter(e => e.archive)
  const visibles = voirArchives ? archives : actifs

  const sortEleves = (list) => {
    return [...list].sort((a, b) => {
      const rang = e => (e.volant ? JOURS_ORDER.length : JOURS_ORDER.indexOf(e.jour || ''))
      const dayA = rang(a)
      const dayB = rang(b)
      
      if (dayA !== dayB) {
        return dayA - dayB
      }
      
      const timeA = a.heure ? a.heure.replace('h', '').padStart(4, '0') : ''
      const timeB = b.heure ? b.heure.replace('h', '').padStart(4, '0') : ''
      return timeA.localeCompare(timeB)
    })
  }

  const sortedEleves = sortEleves(visibles)

  // La liste se place sur l'élève du moment à l'ouverture, et quand l'app revient
  // au premier plan après une longue absence.
  const { jour: jourActuel, cible } = eleveDuMoment(actifs, new Date())
  const cibleId = voirArchives ? null : cible?.id
  const [relance, setRelance] = useState(0)
  const [dejaPlace, setDejaPlace] = useState(false)

  useEffect(() => {
    if (!cibleId || dejaPlace) return
    setDejaPlace(true)
    document.querySelector(`[data-eleve-id="${cibleId}"]`)?.scrollIntoView({ block: 'start' })
  }, [cibleId, dejaPlace, relance])

  useEffect(() => {
    let masqueDepuis = null
    const auRetour = () => {
      if (document.hidden) { masqueDepuis = Date.now(); return }
      if (masqueDepuis && Date.now() - masqueDepuis > 10 * 60 * 1000) {
        setDejaPlace(false)
        setRelance(n => n + 1)
      }
      masqueDepuis = null
    }
    document.addEventListener('visibilitychange', auRetour)
    return () => document.removeEventListener('visibilitychange', auRetour)
  }, [])

  return (
    <div className="list-container">
      <div className="list-header">
        <h2>{voirArchives ? 'ARCHIVES' : 'ELEVES'} ({visibles.length})</h2>
        <button className="btn-cours" onClick={onShowPlanning}>Planning</button>
        <button className="btn-cours" onClick={onShowJournal}>
          Journal{totalSeances > 0 ? ` (${totalSeances})` : ''}
        </button>
        <button className="btn-cours" onClick={onShowCours}>
          Cours{coursCount > 0 ? ` (${coursCount})` : ''}
        </button>
        <button className="btn-primary" onClick={onAddNew}>+ Ajouter</button>
      </div>
      
      {eleves.length === 0 ? (
        <div className="empty-state-container">
          <p className="empty-state">Aucun eleve</p>
          <button className="btn-primary" onClick={onPasteImport} style={{ marginTop: '20px', width: '100%' }}>
            Coller un export
          </button>
        </div>
      ) : (
        <>
          {sortedEleves.length === 0 && (
            <p className="empty-state">
              {voirArchives ? 'Aucun élève archivé' : 'Tous les élèves sont archivés'}
            </p>
          )}

          <div className="eleves-grid">
            {sortedEleves.map(eleve => {
              const aujourdhui = !voirArchives && !eleve.volant && eleve.jour === jourActuel
              const etat = voirArchives ? null : etatDuJour(eleve, eleves)
              const donnees = (eleve.seances || []).filter(s => !s.annule)
              return (
              <div
                key={eleve.id}
                data-eleve-id={eleve.id}
                className={`eleve-card${etat ? ` ${etat}` : ''}${eleve.id === cibleId ? ' prochain' : ''}`}
                onClick={() => onSelectEleve(eleve)}
              >
                <h3>{eleve.prenom} {eleve.nom}</h3>
                <p className="schedule">
                  {eleve.volant ? 'Élève volant' : <>{aujourdhui ? "Aujourd'hui" : eleve.jour} {eleve.heure ? `| ${eleve.heure}` : ''}{etat === 'fait' ? ' ✓ noté' : etat === 'annule' ? ' · Annulé' : ''}</>}
                </p>
                {eleve.instruments && eleve.instruments.length > 0 && (
                  <p className="instruments">{eleve.instruments.join(', ')}</p>
                )}
                <p className="level">{eleve.niveau}</p>
                <p className="seances">{donnees.length} seance{donnees.length !== 1 ? 's' : ''}</p>
                {donnees.length > 0 && (
                  <p className="last-session">
                    derniere: {[...donnees].sort(plusRecenteDabord)[0].date}
                  </p>
                )}
              </div>
              )
            })}
          </div>

          <div className="data-actions">
            <button
              className={`btn-secondary ${voirArchives ? 'btn-actif' : ''}`}
              onClick={() => setVoirArchives(v => !v)}
            >
              {voirArchives ? `← Élèves (${actifs.length})` : `Archives (${archives.length})`}
            </button>
            <button className="btn-secondary" onClick={onExport}>Exporter</button>
            <button className="btn-secondary" onClick={onPasteImport}>Coller export</button>
          </div>
        </>
      )}
    </div>
  )
}
