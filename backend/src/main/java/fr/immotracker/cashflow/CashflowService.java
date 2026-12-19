package fr.immotracker.cashflow;

import fr.immotracker.loan.LoanCalculator;
import fr.immotracker.property.Loan;
import fr.immotracker.property.Property;
import fr.immotracker.property.PropertyRepository;
import fr.immotracker.property.PropertyService;
import fr.immotracker.transaction.Transaction;
import fr.immotracker.transaction.TransactionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.*;

@Service
@Transactional(readOnly = true)
public class CashflowService {

    private final PropertyRepository propertyRepository;
    private final PropertyService propertyService;
    private final TransactionRepository transactions;

    public CashflowService(PropertyRepository propertyRepository, PropertyService propertyService,
                           TransactionRepository transactions) {
        this.propertyRepository = propertyRepository;
        this.propertyService = propertyService;
        this.transactions = transactions;
    }

    public CashflowSummary forProperty(long id) {
        Property p = propertyService.find(id);
        return CashflowSummary.of(seriesOf(p), p.initialOutlay());
    }

    public DashboardDto dashboard() {
        List<Property> all = propertyRepository.findAllByOrderByNameAsc();
        List<List<CashflowPoint>> seriesList = new ArrayList<>();
        List<DashboardDto.PropertySummary> summaries = new ArrayList<>();
        long outlay = 0;
        for (Property p : all) {
            CashflowSummary s = CashflowSummary.of(seriesOf(p), p.initialOutlay());
            seriesList.add(s.series());
            summaries.add(new DashboardDto.PropertySummary(p.getId(), p.getName(), p.getCity(), s.total(), s.percent()));
            outlay += s.initialOutlay();
        }
        CashflowSummary global = CashflowSummary.of(merge(seriesList), outlay);
        return new DashboardDto(global.total(), outlay, global.percent(), global.series(), summaries);
    }

    private List<CashflowPoint> seriesOf(Property p) {
        return series(p, transactions.findByPropertyIdOrderByDateDescIdDesc(p.getId()), LocalDate.now());
    }

    /**
     * Cash-flow cumulé d'un bien : un point à chaque date où la valeur change (jusqu'à today inclus),
     * plus un point final à today. Vide si le bien est acheté après today.
     */
    static List<CashflowPoint> series(Property p, List<Transaction> txs, LocalDate today) {
        if (p.getPurchaseDate().isAfter(today)) {
            return List.of();
        }
        TreeMap<LocalDate, Long> deltas = new TreeMap<>();
        deltas.merge(p.getPurchaseDate(), -p.initialOutlay(), Long::sum);
        Loan loan = p.getLoan();
        if (loan != null) {
            long installment = loan.monthlyPayment() + loan.getMonthlyInsurance();
            for (LocalDate d : LoanCalculator.dueDates(loan.getFirstPaymentDate(), loan.getDurationMonths())) {
                if (d.isAfter(today)) break;
                deltas.merge(d, -installment, Long::sum);
            }
        }
        for (Transaction t : txs) {
            if (!t.getDate().isAfter(today)) {
                deltas.merge(t.getDate(), t.signedAmount(), Long::sum);
            }
        }
        List<CashflowPoint> out = new ArrayList<>();
        long cumul = 0;
        for (var e : deltas.entrySet()) {
            cumul += e.getValue();
            out.add(new CashflowPoint(e.getKey(), cumul));
        }
        if (!out.getLast().date().equals(today)) {
            out.add(new CashflowPoint(today, cumul));
        }
        return out;
    }

    /** Somme de plusieurs séries : à chaque date, somme des dernières valeurs connues de chaque série. */
    static List<CashflowPoint> merge(List<List<CashflowPoint>> seriesList) {
        TreeMap<LocalDate, Long> deltas = new TreeMap<>();
        for (List<CashflowPoint> s : seriesList) {
            long previous = 0;
            for (CashflowPoint pt : s) {
                deltas.merge(pt.date(), pt.value() - previous, Long::sum);
                previous = pt.value();
            }
        }
        List<CashflowPoint> out = new ArrayList<>();
        long cumul = 0;
        for (var e : deltas.entrySet()) {
            cumul += e.getValue();
            out.add(new CashflowPoint(e.getKey(), cumul));
        }
        return out;
    }
}
