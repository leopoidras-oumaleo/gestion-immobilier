package fr.immotracker.cashflow;

import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class CashflowSummaryTest {

    private static final List<CashflowPoint> LOSS = List.of(new CashflowPoint(LocalDate.of(2025, 1, 1), -500_000));

    @Test
    void percentIsNullWhenLoanCoversMoreThanPriceAndFees() {
        // financement à 110 % : sortie initiale négative, un pourcentage n'a pas de sens
        assertThat(CashflowSummary.of(LOSS, -1_000_000).percent()).isNull();
    }

    @Test
    void percentIsNullWhenNothingWasPaidUpfront() {
        assertThat(CashflowSummary.of(LOSS, 0).percent()).isNull();
    }

    @Test
    void percentIsTotalOverOutlay() {
        assertThat(CashflowSummary.of(LOSS, 1_000_000).percent()).isEqualTo(-50.0);
    }
}
