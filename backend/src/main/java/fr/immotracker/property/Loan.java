package fr.immotracker.property;

import fr.immotracker.loan.LoanCalculator;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Getter
@Setter
public class Loan {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @OneToOne
    @JoinColumn(name = "property_id")
    private Property property;
    private String bank;
    private long principal;
    private BigDecimal annualRate;
    private int durationMonths;
    private LocalDate firstPaymentDate;
    private long monthlyInsurance;

    public long monthlyPayment() {
        return LoanCalculator.monthlyPayment(principal, annualRate, durationMonths);
    }

    public long remainingPrincipal(LocalDate at) {
        return LoanCalculator.remainingPrincipal(principal, annualRate, durationMonths, firstPaymentDate, at);
    }
}
