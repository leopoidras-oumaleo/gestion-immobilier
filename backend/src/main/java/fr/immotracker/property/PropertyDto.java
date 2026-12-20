package fr.immotracker.property;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.LocalDate;

/** Entrée et sortie de l'API. downPayment, monthlyPayment et remainingPrincipal sont calculés (ignorés en entrée). */
public record PropertyDto(
        Long id,
        @NotBlank(message = "Le nom est obligatoire") String name,
        String address,
        String postalCode,
        @NotBlank(message = "La ville est obligatoire") String city,
        @PositiveOrZero(message = "La surface doit être positive") BigDecimal surfaceM2,
        String type,
        Integer constructionYear,
        @NotNull(message = "La date d'achat est obligatoire") LocalDate purchaseDate,
        @NotNull(message = "Le prix d'achat est obligatoire") @PositiveOrZero(message = "Le prix doit être positif") Long purchasePrice,
        @PositiveOrZero(message = "Les frais doivent être positifs") long notaryFees,
        @PositiveOrZero(message = "Les frais doivent être positifs") long agencyFees,
        @PositiveOrZero(message = "Les frais doivent être positifs") long fileFees,
        @PositiveOrZero(message = "Les frais doivent être positifs") long guaranteeFees,
        @PositiveOrZero(message = "La taxe foncière doit être positive") Long annualPropertyTax,
        String notes,
        @Valid LoanDto loan,
        Long downPayment) {

    public record LoanDto(
            String bank,
            @Positive(message = "Le montant emprunté doit être positif") long principal,
            @NotNull(message = "Le taux est obligatoire") @DecimalMin(value = "0", message = "Le taux doit être entre 0 et 20 %")
            @DecimalMax(value = "20", message = "Le taux doit être entre 0 et 20 %") BigDecimal annualRate,
            @Min(value = 1, message = "La durée doit être entre 1 et 480 mois")
            @Max(value = 480, message = "La durée doit être entre 1 et 480 mois") int durationMonths,
            @NotNull(message = "La date de 1re échéance est obligatoire") LocalDate firstPaymentDate,
            @PositiveOrZero(message = "L'assurance doit être positive") long monthlyInsurance,
            Long monthlyPayment,
            Long remainingPrincipal) {
    }
}
