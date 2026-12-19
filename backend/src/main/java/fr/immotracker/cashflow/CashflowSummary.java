package fr.immotracker.cashflow;

import java.util.List;

/** percent est null quand rien n'a été avancé (prêt ≥ prix + frais) : un pourcentage n'aurait pas de sens. */
public record CashflowSummary(long total, long initialOutlay, Double percent, List<CashflowPoint> series) {

    static CashflowSummary of(List<CashflowPoint> series, long initialOutlay) {
        long total = series.isEmpty() ? 0 : series.getLast().value();
        return new CashflowSummary(total, initialOutlay, initialOutlay <= 0 ? null : total * 100.0 / initialOutlay, series);
    }
}
