package fr.immotracker.cashflow;

import fr.immotracker.transaction.Category;
import fr.immotracker.transaction.Direction;
import fr.immotracker.transaction.Transaction;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

/** Le cash-flow ne dépend que des transactions : prix, frais et prêt de la fiche n'entrent pas dans le calcul. */
class CashflowServiceTest {

    private static final LocalDate TODAY = LocalDate.of(2025, 3, 1);

    private static Transaction tx(int month, int day, long amount, Direction direction) {
        Transaction t = new Transaction();
        t.setDate(LocalDate.of(2025, month, day));
        t.setAmount(amount);
        t.setDirection(direction);
        t.setCategory(direction == Direction.ENTREE ? Category.LOYER : Category.TRAVAUX);
        return t;
    }

    private static CashflowPoint pt(int m, int d, long v) {
        return new CashflowPoint(LocalDate.of(2025, m, d), v);
    }

    @Test
    void withoutTransactionsSeriesIsEmpty() {
        assertThat(CashflowService.series(List.of(), TODAY)).isEmpty();
    }

    @Test
    void transactionsAreCumulatedFromZero() {
        var series = CashflowService.series(List.of(
                tx(2, 20, 10_000, Direction.SORTIE),
                tx(2, 5, 60_000, Direction.ENTREE)), TODAY);
        assertThat(series).containsExactly(pt(2, 5, 60_000), pt(2, 20, 50_000), pt(3, 1, 50_000));
    }

    @Test
    void futureTransactionIsIgnored() {
        var series = CashflowService.series(List.of(tx(2, 5, 60_000, Direction.ENTREE), tx(4, 5, 60_000, Direction.ENTREE)), TODAY);
        assertThat(series).containsExactly(pt(2, 5, 60_000), pt(3, 1, 60_000));
    }

    @Test
    void onlyFutureTransactionsGiveEmptySeries() {
        assertThat(CashflowService.series(List.of(tx(4, 5, 60_000, Direction.ENTREE)), TODAY)).isEmpty();
    }

    @Test
    void sameDayEventsMergeIntoOnePointAndTodayIsNotDuplicated() {
        var series = CashflowService.series(List.of(
                tx(3, 1, 60_000, Direction.ENTREE),
                tx(3, 1, 10_000, Direction.SORTIE)), TODAY);
        assertThat(series).containsExactly(pt(3, 1, 50_000));
    }

    @Test
    void mergeSumsLastKnownValueOfEachSeries() {
        var a = List.of(pt(1, 1, -100), pt(1, 3, -90));
        var b = List.of(pt(1, 2, -50));
        assertThat(CashflowService.merge(List.of(a, b))).containsExactly(pt(1, 1, -100), pt(1, 2, -150), pt(1, 3, -140));
    }
}
