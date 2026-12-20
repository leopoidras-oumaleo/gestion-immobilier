package fr.immotracker.property;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Getter
@Setter
public class Property {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String name;
    private String address;
    private String postalCode;
    private String city;
    @Column(name = "surface_m2")
    private BigDecimal surfaceM2;
    private String type;
    private Integer constructionYear;
    private LocalDate purchaseDate;
    private long purchasePrice;
    private long notaryFees;
    private long agencyFees;
    private long fileFees;
    private long guaranteeFees;
    private Long annualPropertyTax;
    private String notes;

    @OneToOne(mappedBy = "property", cascade = CascadeType.ALL, orphanRemoval = true)
    private Loan loan;

    public long purchaseFees() {
        return notaryFees + agencyFees + fileFees + guaranteeFees;
    }

    /** Sortie initiale = prix + frais − montant emprunté (= apport). */
    public long initialOutlay() {
        return purchasePrice + purchaseFees() - (loan == null ? 0 : loan.getPrincipal());
    }
}
