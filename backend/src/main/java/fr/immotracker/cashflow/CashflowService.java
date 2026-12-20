package fr.immotracker.cashflow;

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
        propertyService.find(id);
        return CashflowSummary.of(seriesOf(id));
    }

    public DashboardDto dashboard() {
        List<List<CashflowPoint>> seriesList = new ArrayList<>();
        List<DashboardDto.PropertySummary> summaries = new ArrayList<>();
        for (Property p : propertyRepository.findAllByOrderByNameAsc()) {
            CashflowSummary s = CashflowSummary.of(seriesOf(p.getId()));
            seriesList.add(s.series());
            summaries.add(new DashboardDto.PropertySummary(p.getId(), p.getName(), p.getCity(), s.total()));
        }
        CashflowSummary global = CashflowSummary.of(merge(seriesList));
        return new DashboardDto(global.total(), global.series(), summaries);
    }

    private List<CashflowPoint> seriesOf(long propertyId) {
        return series(transactions.findByPropertyIdOrderByDateDescIdDesc(propertyId), LocalDate.now());
    }

    /**
     * Cash-flow cumulé, uniquement à partir des transactions (les infos du bien n'entrent pas dans le calcul) :
     * un point à chaque date de transaction jusqu'à today inclus, plus un point final à today. Vide sans transaction.
     */
    static List<CashflowPoint> series(List<Transaction> txs, LocalDate today) {
        TreeMap<LocalDate, Long> deltas = new TreeMap<>();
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
        if (!out.isEmpty() && !out.getLast().date().equals(today)) {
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
