package fr.immotracker.cashflow;

import java.util.List;

public record DashboardDto(long total, long initialOutlay, double percent, List<CashflowPoint> series,
                           List<PropertySummary> properties) {

    public record PropertySummary(long id, String name, String city, long total, double percent) {
    }
}
