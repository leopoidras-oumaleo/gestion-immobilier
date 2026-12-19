package fr.immotracker.cashflow;

import java.util.List;

public record CashflowSummary(long total, List<CashflowPoint> series) {

    static CashflowSummary of(List<CashflowPoint> series) {
        return new CashflowSummary(series.isEmpty() ? 0 : series.getLast().value(), series);
    }
}
