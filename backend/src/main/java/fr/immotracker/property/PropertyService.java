package fr.immotracker.property;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;

@Service
@Transactional
public class PropertyService {

    private final PropertyRepository repository;

    public PropertyService(PropertyRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<PropertyDto> list() {
        return repository.findAllByOrderByNameAsc().stream().map(PropertyService::toDto).toList();
    }

    @Transactional(readOnly = true)
    public PropertyDto get(long id) {
        return toDto(find(id));
    }

    public PropertyDto create(PropertyDto dto) {
        Property p = new Property();
        apply(p, dto);
        return toDto(repository.save(p));
    }

    public PropertyDto update(long id, PropertyDto dto) {
        Property p = find(id);
        apply(p, dto);
        return toDto(repository.saveAndFlush(p));
    }

    public void delete(long id) {
        repository.delete(find(id));
    }

    public Property find(long id) {
        return repository.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Bien introuvable"));
    }

    private static void apply(Property p, PropertyDto d) {
        p.setName(d.name());
        p.setAddress(d.address());
        p.setPostalCode(d.postalCode());
        p.setCity(d.city());
        p.setSurfaceM2(d.surfaceM2());
        p.setType(d.type());
        p.setConstructionYear(d.constructionYear());
        p.setPurchaseDate(d.purchaseDate());
        p.setPurchasePrice(d.purchasePrice());
        p.setNotaryFees(d.notaryFees());
        p.setAgencyFees(d.agencyFees());
        p.setFileFees(d.fileFees());
        p.setGuaranteeFees(d.guaranteeFees());
        p.setAnnualPropertyTax(d.annualPropertyTax());
        p.setNotes(d.notes());
        if (d.loan() == null) {
            p.setLoan(null);
            return;
        }
        // mise à jour en place : un delete + insert violerait l'unicité de property_id
        Loan l = p.getLoan() != null ? p.getLoan() : new Loan();
        l.setProperty(p);
        l.setBank(d.loan().bank());
        l.setPrincipal(d.loan().principal());
        l.setAnnualRate(d.loan().annualRate());
        l.setDurationMonths(d.loan().durationMonths());
        l.setFirstPaymentDate(d.loan().firstPaymentDate());
        l.setMonthlyInsurance(d.loan().monthlyInsurance());
        p.setLoan(l);
    }

    static PropertyDto toDto(Property p) {
        Loan l = p.getLoan();
        PropertyDto.LoanDto loan = l == null ? null : new PropertyDto.LoanDto(l.getBank(), l.getPrincipal(),
                l.getAnnualRate(), l.getDurationMonths(), l.getFirstPaymentDate(), l.getMonthlyInsurance(),
                l.monthlyPayment(), l.remainingPrincipal(LocalDate.now()));
        return new PropertyDto(p.getId(), p.getName(), p.getAddress(), p.getPostalCode(), p.getCity(),
                p.getSurfaceM2(), p.getType(), p.getConstructionYear(), p.getPurchaseDate(), p.getPurchasePrice(),
                p.getNotaryFees(), p.getAgencyFees(), p.getFileFees(), p.getGuaranteeFees(),
                p.getAnnualPropertyTax(), p.getNotes(), loan, p.initialOutlay());
    }
}
