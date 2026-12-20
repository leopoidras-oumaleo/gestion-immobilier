package fr.immotracker.transaction;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.time.LocalDate;

public record TransactionDto(
        Long id,
        Long propertyId,
        @NotNull(message = "La date est obligatoire") LocalDate date,
        @Positive(message = "Le montant doit être positif") long amount,
        @NotNull(message = "Le sens est obligatoire") Direction direction,
        @NotNull(message = "La catégorie est obligatoire") Category category,
        String label,
        String note) {

    static TransactionDto of(Transaction t) {
        return new TransactionDto(t.getId(), t.getPropertyId(), t.getDate(), t.getAmount(), t.getDirection(),
                t.getCategory(), t.getLabel(), t.getNote());
    }

    void applyTo(Transaction t) {
        t.setDate(date);
        t.setAmount(amount);
        t.setDirection(direction);
        t.setCategory(category);
        t.setLabel(label);
        t.setNote(note);
    }
}
