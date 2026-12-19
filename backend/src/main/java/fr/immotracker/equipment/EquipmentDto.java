package fr.immotracker.equipment;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;

import java.time.LocalDate;

/** createTransaction : en écriture seulement, crée aussi une dépense Travaux du montant du coût. */
public record EquipmentDto(
        Long id,
        Long propertyId,
        @NotBlank(message = "L'équipement est obligatoire") String name,
        @NotNull(message = "La date de remplacement est obligatoire") LocalDate replacedOn,
        @PositiveOrZero(message = "Le coût doit être positif") Long cost,
        String brandModel,
        @PositiveOrZero(message = "La garantie doit être positive") Integer warrantyMonths,
        String note,
        boolean createTransaction) {

    static EquipmentDto of(Equipment e) {
        return new EquipmentDto(e.getId(), e.getPropertyId(), e.getName(), e.getReplacedOn(), e.getCost(),
                e.getBrandModel(), e.getWarrantyMonths(), e.getNote(), false);
    }

    void applyTo(Equipment e) {
        e.setName(name);
        e.setReplacedOn(replacedOn);
        e.setCost(cost);
        e.setBrandModel(brandModel);
        e.setWarrantyMonths(warrantyMonths);
        e.setNote(note);
    }
}
