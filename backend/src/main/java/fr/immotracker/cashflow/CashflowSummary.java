package fr.immotracker.cashflow;

import java.util.List;

public record CashflowSummary(long total, long initialOutlay, double percent, List<CashflowPoint> series) {

    static CashflowSummary of(List<CashflowPoint> series, long initialOutlay) {
        long total = series.isEmpty() ? 0 : series.getLast().value();
        return new CashflowSummary(total, initialOutlay, initialOutlay == 0 ? 0 : total * 100.0 / initialOutlay, series);
    }
}
