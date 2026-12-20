package fr.immotracker.loan;

import java.math.BigDecimal;
import java.math.MathContext;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.IntStream;

/** Prêt amortissable à taux fixe et mensualités constantes. Montants en centimes. */
public final class LoanCalculator {

    private static final MathContext MC = MathContext.DECIMAL128;

    private LoanCalculator() {
    }

    public static long monthlyPayment(long principalCents, BigDecimal annualRatePct, int months) {
        BigDecimal p = BigDecimal.valueOf(principalCents);
        BigDecimal r = monthlyRate(annualRatePct);
        if (r.signum() == 0) {
            return p.divide(BigDecimal.valueOf(months), 0, RoundingMode.HALF_UP).longValueExact();
        }
        BigDecimal denominator = BigDecimal.ONE.subtract(BigDecimal.ONE.add(r).pow(-months, MC));
        return p.multiply(r).divide(denominator, 0, RoundingMode.HALF_UP).longValueExact();
    }

    public static List<LocalDate> dueDates(LocalDate firstPaymentDate, int months) {
        return IntStream.range(0, months).mapToObj(firstPaymentDate::plusMonths).toList();
    }

    public static long remainingPrincipal(long principalCents, BigDecimal annualRatePct, int months,
                                          LocalDate firstPaymentDate, LocalDate at) {
        long paid = dueDates(firstPaymentDate, months).stream().filter(d -> !d.isAfter(at)).count();
        if (paid >= months) {
            return 0;
        }
        BigDecimal r = monthlyRate(annualRatePct);
        BigDecimal payment = BigDecimal.valueOf(monthlyPayment(principalCents, annualRatePct, months));
        BigDecimal balance = BigDecimal.valueOf(principalCents);
        for (long i = 0; i < paid; i++) {
            balance = balance.add(balance.multiply(r, MC)).subtract(payment);
        }
        return Math.max(0, balance.setScale(0, RoundingMode.HALF_UP).longValueExact());
    }

    private static BigDecimal monthlyRate(BigDecimal annualRatePct) {
        return annualRatePct.divide(BigDecimal.valueOf(1200), MC);
    }
}
