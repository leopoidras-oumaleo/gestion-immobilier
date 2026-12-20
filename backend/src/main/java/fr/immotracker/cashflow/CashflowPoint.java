package fr.immotracker.cashflow;

import java.time.LocalDate;

/** Cash-flow cumulé (centimes) à une date. */
public record CashflowPoint(LocalDate date, long value) {
}
