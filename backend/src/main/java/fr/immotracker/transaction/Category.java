package fr.immotracker.transaction;

/** Proposées à la saisie : LOYER, ACOMPTE, TAXE_FONCIERE, TRAVAUX, FRAIS_AGENCE, MENSUALITE_BANCAIRE. Les autres restent lisibles pour les anciennes données. */
public enum Category {
    LOYER, ACOMPTE, MENSUALITE_BANCAIRE, CHARGES_COPRO, FRAIS_AGENCE, TRAVAUX, TAXE_FONCIERE, ASSURANCE_PNO, FRAIS_GESTION, AUTRE_ENTREE, AUTRE_SORTIE
}
