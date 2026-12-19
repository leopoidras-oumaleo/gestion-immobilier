package fr.immotracker.loan;

import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class LoanCalculatorTest {

    private static final BigDecimal RATE = new BigDecimal("3.5");

    @Test
    void monthlyPaymentUsesConstantAnnuityFormula() {
        assertThat(LoanCalculator.monthlyPayment(20_000_000, RATE, 240)).isEqualTo(115_992);
    }

    @Test
    void zeroRateSplitsPrincipalEvenly() {
        assertThat(LoanCalculator.monthlyPayment(12_000_000, BigDecimal.ZERO, 120)).isEqualTo(100_000);
    }

    @Test
    void dueDatesClampToEndOfMonth() {
        assertThat(LoanCalculator.dueDates(LocalDate.of(2025, 1, 31), 3)).isEqualTo(List.of(
                LocalDate.of(2025, 1, 31), LocalDate.of(2025, 2, 28), LocalDate.of(2025, 3, 31)));
    }

    @Test
    void remainingPrincipalBeforeFirstPaymentIsFullPrincipal() {
        assertThat(LoanCalculator.remainingPrincipal(20_000_000, RATE, 240,
                LocalDate.of(2025, 1, 5), LocalDate.of(2025, 1, 4))).isEqualTo(20_000_000);
    }

    @Test
    void remainingPrincipalAfterLastPaymentIsZero() {
        assertThat(LoanCalculator.remainingPrincipal(20_000_000, RATE, 240,
                LocalDate.of(2025, 1, 5), LocalDate.of(2045, 12, 31))).isZero();
    }

    @Test
    void remainingPrincipalDecreasesAfterFirstPayment() {
        // 200 000 € à 3,5 % : intérêts du 1er mois = 583,33 €, capital remboursé = 1159,92 − 583,33 = 576,59 €
        assertThat(LoanCalculator.remainingPrincipal(20_000_000, RATE, 240,
                LocalDate.of(2025, 1, 5), LocalDate.of(2025, 1, 5))).isEqualTo(20_000_000 - 57_659);
    }
}
