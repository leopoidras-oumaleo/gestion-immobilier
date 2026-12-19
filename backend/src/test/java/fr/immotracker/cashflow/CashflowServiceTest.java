package fr.immotracker.cashflow;

import fr.immotracker.loan.LoanCalculator;
import fr.immotracker.property.Loan;
import fr.immotracker.property.Property;
import fr.immotracker.transaction.Category;
import fr.immotracker.transaction.Direction;
import fr.immotracker.transaction.Transaction;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class CashflowServiceTest {

    private static final LocalDate TODAY = LocalDate.of(2025, 3, 1);

    private static Property property() {
        Property p = new Property();
        p.setPurchaseDate(LocalDate.of(2025, 1, 10));
        p.setPurchasePrice(10_000_000);
        p.setNotaryFees(800_000);
        return p;
    }

    private static Loan loan(Property p, LocalDate firstPayment) {
        Loan l = new Loan();
        l.setProperty(p);
        l.setPrincipal(9_000_000);
        l.setAnnualRate(new BigDecimal("3.5"));
        l.setDurationMonths(240);
        l.setFirstPaymentDate(firstPayment);
        l.setMonthlyInsurance(2_000);
        p.setLoan(l);
        return l;
    }

    private static Transaction tx(LocalDate date, long amount, Direction direction) {
        Transaction t = new Transaction();
        t.setDate(date);
        t.setAmount(amount);
        t.setDirection(direction);
        t.setCategory(direction == Direction.ENTREE ? Category.LOYER : Category.TRAVAUX);
        return t;
    }

    private static CashflowPoint pt(int m, int d, long v) {
        return new CashflowPoint(LocalDate.of(2025, m, d), v);
    }

    @Test
    void withoutLoanSeriesStartsWithPriceAndFeesThenAddsRent() {
        var series = CashflowService.series(property(),
                List.of(tx(LocalDate.of(2025, 2, 5), 60_000, Direction.ENTREE)), TODAY);
        assertThat(series).containsExactly(pt(1, 10, -10_800_000), pt(2, 5, -10_740_000), pt(3, 1, -10_740_000));
    }

    @Test
    void withLoanInitialOutlayExcludesPrincipalAndInstallmentsAreSubtracted() {
        Property p = property();
        loan(p, LocalDate.of(2025, 2, 15));
        long installment = LoanCalculator.monthlyPayment(9_000_000, new BigDecimal("3.5"), 240) + 2_000;

        var series = CashflowService.series(p, List.of(), TODAY);

        assertThat(series).containsExactly(pt(1, 10, -1_800_000), pt(2, 15, -1_800_000 - installment),
                pt(3, 1, -1_800_000 - installment));
    }

    @Test
    void loanStartingAfterTodayHasNoInstallments() {
        Property p = property();
        loan(p, LocalDate.of(2025, 6, 15));
        assertThat(CashflowService.series(p, List.of(), TODAY)).containsExactly(pt(1, 10, -1_800_000), pt(3, 1, -1_800_000));
    }

    @Test
    void futureTransactionIsIgnored() {
        var series = CashflowService.series(property(),
                List.of(tx(LocalDate.of(2025, 4, 5), 60_000, Direction.ENTREE)), TODAY);
        assertThat(series).containsExactly(pt(1, 10, -10_800_000), pt(3, 1, -10_800_000));
    }

    @Test
    void sameDayEventsMergeIntoOnePointAndTodayIsNotDuplicated() {
        var series = CashflowService.series(property(), List.of(
                tx(LocalDate.of(2025, 3, 1), 60_000, Direction.ENTREE),
                tx(LocalDate.of(2025, 3, 1), 10_000, Direction.SORTIE)), TODAY);
        assertThat(series).containsExactly(pt(1, 10, -10_800_000), pt(3, 1, -10_750_000));
    }

    @Test
    void propertyBoughtAfterTodayHasEmptySeries() {
        Property p = property();
        p.setPurchaseDate(LocalDate.of(2025, 5, 1));
        assertThat(CashflowService.series(p, List.of(), TODAY)).isEmpty();
    }

    @Test
    void mergeSumsLastKnownValueOfEachSeries() {
        var a = List.of(pt(1, 1, -100), pt(1, 3, -90));
        var b = List.of(pt(1, 2, -50));
        assertThat(CashflowService.merge(List.of(a, b))).containsExactly(pt(1, 1, -100), pt(1, 2, -150), pt(1, 3, -140));
    }
}
